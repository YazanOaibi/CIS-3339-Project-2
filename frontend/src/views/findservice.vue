<!-- This view shows a list of services. Users can search for services
and click on a service to view the service's details. -->

<template>
  <main>
    <div>
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Find Services
      </h1>
    </div>

    <div class="px-10 pt-20">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <h2 class="text-2xl font-bold">
          Search Service By
        </h2>

        <div class="flex flex-col">
          <select
            v-model="searchBy"
            class="rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
          >
            <option value="Service Name">
              Service Name
            </option>

            <option value="Service Description">
              Service Description
            </option>
          </select>
        </div>

        <!-- Search by Name -->
        <div
          v-if="searchBy === 'Service Name'"
          class="flex flex-col"
        >
          <label class="block">
            <input
              v-model="name"
              type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder="Enter service name"
              @keyup.enter="handleSubmitForm"
            />
          </label>
        </div>

        <!-- Search by Description -->
        <div
          v-if="searchBy === 'Service Description'"
          class="flex flex-col"
        >
          <label class="block">
            <input
              v-model="description"
              type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder="Enter service description"
              @keyup.enter="handleSubmitForm"
            />
          </label>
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
            Search Service
          </button>
        </div>
      </div>
    </div>

    <hr class="mt-10 mb-10" />

    <!-- Service List -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
      <div class="ml-10">
        <h2 class="text-2xl font-bold">
          List of Services
        </h2>

        <h3 class="italic">
          Click table row to view service details
        </h3>
      </div>

      <div class="flex flex-col col-span-2">

        <!-- Loading -->
        <p
          v-if="loading"
          class="text-center p-4"
        >
          Loading services...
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
  getServices,
  searchServices
} from '../api/api'

import { useApi } from '../composables/useApi'
import DataTable from '../components/DataTable.vue'

const router = useRouter()

const services = ref([])

const searchBy = ref('')
const name = ref('')
const description = ref('')

/*
 * F3 DataTable columns
 */
const columns = [
  {
    key: 'name',
    label: 'Service Name'
  },
  {
    key: 'description',
    label: 'Service Description'
  }
]

/*
 * Convert services into rows
 * for the reusable DataTable.
 */
const tableRows = computed(() => {
  return services.value.map((service) => ({
    _id: service._id,

    name: service.name || '',

    description: service.description || ''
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
} = useApi(getServices)

watch(data, (newData) => {
  services.value = Array.isArray(newData)
    ? newData
    : []
})

const loadData = async () => {
  searchBy.value = ''
  name.value = ''
  description.value = ''

  try {
    await execute()
  } catch (err) {
    // Error is stored by useApi
  }
}

const handleSubmitForm = async () => {
  let query = null

  if (searchBy.value === 'Service Name') {
    if (!name.value) {
      return
    }

    query = {
      searchBy: 'name',
      name: name.value
    }
  } else if (
    searchBy.value === 'Service Description'
  ) {
    if (!description.value) {
      return
    }

    query = {
      searchBy: 'description',
      description: description.value
    }
  } else {
    return
  }

  try {
    loading.value = true
    error.value = null

    const response = await searchServices(query)

    data.value = response
  } catch (err) {
    error.value =
      err?.message || 'Unable to search services'
  } finally {
    loading.value = false
  }
}

/*
 * Open service when DataTable row is clicked.
 */
const handleRowClick = (row) => {
  router.push({
    name: 'servicedetails',
    params: {
      id: row._id
    }
  })
}

onMounted(() => {
  loadData()
})
</script>