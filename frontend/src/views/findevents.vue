<!-- This view displays a list of events. Users can search for events,
and click on an event to view that event's details. -->

<template>
  <main>
    <div>
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        List of Events
      </h1>
    </div>

    <div class="px-10 pt-20">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <h2 class="text-2xl font-bold">
          Search Event By
        </h2>

        <div class="flex flex-col">
          <select
            v-model="searchBy"
            class="rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
          >
            <option value="Event Name">
              Event Name
            </option>

            <option value="Event Date">
              Event Date
            </option>
          </select>
        </div>

        <!-- Search by Event Name -->
        <div
          v-if="searchBy === 'Event Name'"
          class="flex flex-col"
        >
          <label class="block">
            <input
              v-model="name"
              type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder="Enter event name"
              @keyup.enter="handleSubmitForm"
            />
          </label>
        </div>

        <!-- Search by Event Date -->
        <div
          v-if="searchBy === 'Event Date'"
          class="flex flex-col"
        >
          <input
            v-model="eventDate"
            type="date"
            class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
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
            Search Event
          </button>
        </div>
      </div>
    </div>

    <hr class="mt-10 mb-10" />

    <!-- Event List -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
      <div class="ml-10">
        <h2 class="text-2xl font-bold">
          List of Events
        </h2>

        <h3 class="italic">
          Click table row to view event details
        </h3>
      </div>

      <div class="flex flex-col col-span-2">

        <!-- Loading -->
        <p
          v-if="loading"
          class="text-center p-4"
        >
          Loading events...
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
  getEvents,
  searchEvents
} from '../api/api'

import { useApi } from '../composables/useApi'
import DataTable from '../components/DataTable.vue'

const router = useRouter()

const events = ref([])

const searchBy = ref('')
const name = ref('')
const eventDate = ref('')

/*
 * F3 DataTable columns
 */
const columns = [
  {
    key: 'name',
    label: 'Event Name'
  },
  {
    key: 'date',
    label: 'Event Date'
  },
  {
    key: 'address',
    label: 'Event Address'
  }
]

/*
 * Convert events into rows for DataTable.
 */
const tableRows = computed(() => {
  return events.value.map((event) => ({
    _id: event._id,

    name: event.name || '',

    date: formatDate(event.date),

    address: event.address?.line1 || ''
  }))
})

/*
 * F2 useApi
 */
const {
  data,
  loading,
  error,
  execute
} = useApi(getEvents)

watch(data, (newData) => {
  events.value = Array.isArray(newData)
    ? newData
    : []
})

const loadData = async () => {
  searchBy.value = ''
  name.value = ''
  eventDate.value = ''

  try {
    await execute()
  } catch (err) {
    // Error is stored by useApi
  }
}

const handleSubmitForm = async () => {
  let query = null

  if (searchBy.value === 'Event Name') {
    if (!name.value) {
      return
    }

    query = {
      searchBy: 'name',
      name: name.value
    }
  } else if (
    searchBy.value === 'Event Date'
  ) {
    if (!eventDate.value) {
      return
    }

    const date = new Date(eventDate.value)

    const formattedDate =
      date.toISOString().substring(0, 10)

    query = {
      searchBy: 'date',
      eventDate: formattedDate
    }
  } else {
    return
  }

  try {
    loading.value = true
    error.value = null

    const response = await searchEvents(query)

    data.value = response
  } catch (err) {
    error.value =
      err?.message || 'Unable to search events'
  } finally {
    loading.value = false
  }
}

const formatDate = (date) => {
  if (!date) {
    return ''
  }

  const isoDate = new Date(date)

  const year = isoDate.getUTCFullYear()

  const month = String(
    isoDate.getUTCMonth() + 1
  ).padStart(2, '0')

  const day = String(
    isoDate.getUTCDate()
  ).padStart(2, '0')

  return `${month}/${day}/${year}`
}

/*
 * Open event when DataTable row is clicked.
 */
const handleRowClick = (row) => {
  router.push({
    name: 'eventdetails',
    params: {
      id: row._id
    }
  })
}

onMounted(() => {
  loadData()
})
</script>