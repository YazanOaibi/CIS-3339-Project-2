// This file contains all API calls to the API endpoints

import axios from "axios";

// Create HTTP client
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_ROOT_API,
  headers: {
    "Content-Type": "application/json",
  },
});

// ======================================================
// Authentication Header
// ======================================================

export function setAuthHeader(token) {
  apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

export function removeAuthHeader() {
  delete apiClient.defaults.headers.common["Authorization"];
}

// ======================================================
// Centralized Axios Error Handling
// ======================================================

apiClient.interceptors.response.use(
  (response) => response,

  (error) => {
    let message = "Something went wrong";

    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;

      // Get readable error message from backend
      if (data?.error) {
        message = data.error;
      } else if (data?.message) {
        message = data.message;
      } else if (typeof data === "string") {
        message = data;
      } else if (error.message) {
        message = error.message;
      }

      // Invalid or expired authentication
      if (status === 401) {
        localStorage.removeItem("authToken");
        removeAuthHeader();

        // Notify the Vue application so Pinia session state is cleared
        window.dispatchEvent(new Event("auth:unauthorized"));

        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    } else if (error.request) {
      message = "Unable to connect to the server";
    } else if (error.message) {
      message = error.message;
    }

    return Promise.reject(new Error(message));
  }
);

// ======================================================
// Login / Logout
// ======================================================

export async function loginUser(username, password) {
  const response = await apiClient.post("/users/login", {
    username,
    password,
  });

  const token = response.data.token;

  localStorage.setItem("authToken", token);

  setAuthHeader(token);

  return token;
}

export function logoutUser() {
  localStorage.removeItem("authToken");

  removeAuthHeader();
}

// ======================================================
// Organization
// ======================================================

export async function getOrgName() {
  const response = await apiClient.get("/org");

  return response.data;
}

// ======================================================
// Events
// ======================================================

// Get all events
export const getEvents = async () => {
  const response = await apiClient.get("/events/");

  return response.data;
};

// Get event by ID
export const getEventById = async (id) => {
  const response = await apiClient.get(`/events/id/${id}`);

  return response.data;
};

// Search events
export const searchEvents = async (query) => {
  const params = {};

  if (query.searchBy === "name") {
    params.searchBy = query.searchBy;
    params.name = query.name || "";
  } else if (query.searchBy === "date") {
    params.searchBy = "date";
    params.eventDate = query.eventDate || "";
  }

  const response = await apiClient.get("/events/search", {
    params,
  });

  return response.data;
};

// Get events for which client is registered
export const getClientEvents = async (id) => {
  const response = await apiClient.get(`/events/client/${id}`);

  return response.data;
};

// Get events for which client is NOT registered
export const getNonClientEvents = async (id) => {
  const response = await apiClient.get(
    `/events/client/${id}/not-registered`
  );

  return response.data;
};

// Get attendees for event
export const getEventAttendees = async (id) => {
  const response = await apiClient.get(
    `/events/attendees/${id}`
  );

  return response.data;
};

// Get events by service
export const getEventsByServiceId = async (id) => {
  const response = await apiClient.get(
    `/events/service/${id}`
  );

  return response.data;
};

// Create event
export const createEvent = async (eventData) => {
  const response = await apiClient.post(
    "/events/",
    eventData
  );

  return response.data;
};

// Update event
export const updateEvent = async (id, eventData) => {
  const response = await apiClient.put(
    `/events/update/${id}`,
    eventData
  );

  return response.data;
};

// Register attendee
export const registerAttendee = async (
  eventId,
  clientId
) => {
  const response = await apiClient.put(
    "/events/register",
    {},
    {
      params: {
        event: eventId,
        client: clientId,
      },
    }
  );

  return response.data;
};

// Deregister attendee
export const deregisterAttendee = async (
  eventId,
  clientId
) => {
  const response = await apiClient.put(
    "/events/deregister",
    {},
    {
      params: {
        event: eventId,
        client: clientId,
      },
    }
  );

  return response.data;
};

// Delete event
export const deleteEvent = async (id) => {
  const response = await apiClient.delete(
    `/events/${id}`
  );

  return response.data;
};

// Dashboard attendance
export const getAttendance = async () => {
  const response = await apiClient.get(
    "/events/attendance"
  );

  return response.data;
};

// ======================================================
// Clients
// ======================================================

// Get all clients
export const getClients = async () => {
  const response = await apiClient.get("/clients");

  return response.data;
};

// Get client by ID
export const getClientById = async (id) => {
  const response = await apiClient.get(
    `/clients/id/${id}`
  );

  return response.data;
};

// Search clients
export const searchClients = async (query) => {
  const params = {};

  if (query.searchBy === "name") {
    params.searchBy = query.searchBy;
    params.firstName = query.firstName || "";
    params.lastName = query.lastName || "";
  } else if (query.searchBy === "number") {
    params.searchBy = query.searchBy;
    params.phoneNumber = query.phoneNumber || "";
  }

  const response = await apiClient.get(
    "/clients/search",
    {
      params,
    }
  );

  return response.data;
};

// Create client
export const createClient = async (newClient) => {
  const response = await apiClient.post(
    "/clients",
    newClient
  );

  return response.data;
};

// Update client
export const updateClient = async (
  id,
  updatedClient
) => {
  const response = await apiClient.put(
    `/clients/update/${id}`,
    updatedClient
  );

  return response.data;
};

// Delete client
export const deleteClientbyId = async (id) => {
  const response = await apiClient.delete(
    `/clients/${id}`
  );

  return response.data;
};

// Dashboard clients by ZIP
export const getClientsByZipCode = async () => {
  const response = await apiClient.get(
    "/clients/byzip"
  );

  return response.data;
};

// ======================================================
// Services
// ======================================================

// Get all services
export const getServices = async () => {
  const response = await apiClient.get(
    "/services/"
  );

  return response.data;
};

// Get service by ID
export const getServiceById = async (id) => {
  const response = await apiClient.get(
    `/services/id/${id}`
  );

  return response.data;
};

// Search services
export const searchServices = async (query) => {
  const params = {
    searchBy: query.searchBy,
  };

  if (query.searchBy === "name") {
    params.name = query.name || "";
  } else if (query.searchBy === "description") {
    params.description = query.description || "";
  }

  const response = await apiClient.get(
    "/services/search",
    {
      params,
    }
  );

  return response.data;
};

// Create service
export const createService = async (
  newService
) => {
  const response = await apiClient.post(
    "/services",
    newService
  );

  return response.data;
};

// Update service
export const updateService = async (
  id,
  updatedService
) => {
  const response = await apiClient.put(
    `/services/update/${id}`,
    updatedService
  );

  return response.data;
};

// Delete service
export const deleteService = async (id) => {
  const response = await apiClient.delete(
    `/services/${id}`
  );

  return response.data;
};

export default apiClient;