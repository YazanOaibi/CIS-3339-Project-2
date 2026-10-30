<!-- This view displays a list of clients. The user can search for clients,
and click on a client to view that client's information. -->

<template>
  <main>
    <div>
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Find Client
      </h1>
    </div>

    <div class="px-10 pt-20">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <h2 class="text-2xl font-bold">
          Search Client By
        </h2>

        <div class="flex flex-col">
          <select
            v-model="searchBy"
            class="rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
          >
            <option value="Client Name">
              Client Name
            </option>

            <option value="Client Number">
              Client Number
            </option>
          </select>
        </div>

        <!-- Search by Name -->
        <div
          v-if="searchBy === 'Client Name'"
          class="flex flex-col"
        >
          <label class="block">
            <input
              v-model="firstName"
              type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder="Enter first name"
              @keyup.enter="handleSubmitForm"
            />
          </label>
        </div>

        <div
          v-if="searchBy === 'Client Name'"
          class="flex flex-col"
        >
          <label class="block">
            <input
              v-model="lastName"
              type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder="Enter last name"
              @keyup.enter="handleSubmitForm"
            />
          </label>
        </div>

        <!-- Search by Phone -->
        <div
          v-if="searchBy === 'Client Number'"
          class="flex flex-col"
        >
          <input
            v-model="phoneNumber"
            type="text"
            class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
            placeholder="Enter Client Phone Number"
            @keyup.enter="handleSubmitForm"
          />
        </div>
      </div>

      <!-- Buttons -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div></div>
        <div></div>

        <div class="mt-5 grid-cols-2">
          <button
            type="button"
            class="mr-10 border border-red-700 bg-white text-red-700 rounded"
            @click="loadData"
          >
            Clear Search
          </button>

          <button
            type="button"
            class="bg-red-700 text-white rounded disabled:opacity-50"
            :disabled="loading"
            @click="handleSubmitForm"
          >
            Search Client
          </button>
        </div>
      </div>
    </div>

    <hr class="mt-10 mb-10" />

    <!-- Client List -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
      <div class="ml-10">
        <h2 class="text-2xl font-bold">
          List of Clients
        </h2>

        <h3 class="italic">
          Click table row to view client details
        </h3>
      </div>

      <div class="flex flex-col col-span-2">

        <!-- Loading -->
        <p
          v-if="loading"
          class="text-center p-4"
        >
          Loading clients...
        </p>

        <!-- Error -->
        <p
          v-else-if="error"
          class="text-red-500 text-center p-4"
        >
          {{ error }}
        </p>

        <!-- Reusable DataTable -->
        <DataTable
          v-else
          :columns="columns"
          :rows="tableRows"
          :page-size="5"
          @row-click="handleRowClick"
        />
      </div>
    </div>
  </main>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted,
  watch
} from 'vue'

import { useRouter } from 'vue-router'

import {
  getClients,
  searchClients
} from '../api/api'

import { useApi } from '../composables/useApi'
import DataTable from '../components/DataTable.vue'

const router = useRouter()

const clients = ref([])

const searchBy = ref('')
const firstName = ref('')
const lastName = ref('')
const phoneNumber = ref('')

/*
 * F3 DataTable columns
 */
const columns = [
  {
    key: 'name',
    label: 'Name'
  },
  {
    key: 'phone',
    label: 'Phone number'
  },
  {
    key: 'city',
    label: 'City'
  }
]

/*
 * Convert client data into rows that can
 * be used by the reusable DataTable.
 */
const tableRows = computed(() => {
  return clients.value.map((client) => ({
    _id: client._id,

    name:
      `${client.firstName || ''} ${client.lastName || ''}`.trim(),

    phone:
      client.phoneNumber?.primary || '',

    city:
      client.address?.city || ''
  }))
})

/*
 * F2 useApi composable
 */
const {
  data,
  loading,
  error,
  execute
} = useApi(getClients)

/*
 * Keep client list synchronized
 * with useApi data.
 */
watch(data, (newData) => {
  clients.value = Array.isArray(newData)
    ? newData
    : []
})

const loadData = async () => {
  searchBy.value = ''
  firstName.value = ''
  lastName.value = ''
  phoneNumber.value = ''

  try {
    await execute()
  } catch (err) {
    // Error is stored by useApi
  }
}

const handleSubmitForm = async () => {
  let query = null

  if (searchBy.value === 'Client Name') {
    if (!firstName.value && !lastName.value) {
      return
    }

    query = {
      searchBy: 'name',
      firstName: firstName.value,
      lastName: lastName.value
    }
  } else if (
    searchBy.value === 'Client Number'
  ) {
    if (!phoneNumber.value) {
      return
    }

    query = {
      searchBy: 'number',
      phoneNumber: phoneNumber.value
    }
  } else {
    return
  }

  try {
    loading.value = true
    error.value = null

    const response = await searchClients(query)

    data.value = response
  } catch (err) {
    error.value =
      err?.message || 'Unable to search clients'
  } finally {
    loading.value = false
  }
}

/*
 * Called when a DataTable row is clicked.
 */
const handleRowClick = (row) => {
  router.push({
    name: 'clientdetails',
    params: {
      id: row._id
    }
  })
}

onMounted(() => {
  loadData()
})
</script>