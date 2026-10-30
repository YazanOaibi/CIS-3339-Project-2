<!-- This is the home view - which shows a dashboard -->

<template>
  <main>
    <div>
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Dashboard
      </h1>

      <br />

      <!-- Events Attendance -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div class="ml-10"></div>

        <div class="flex flex-col col-span-2">
          <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
            Events Attendance
          </h1>

          <!-- Loading -->
          <div
            v-if="attendanceLoading"
            class="mt-10"
          >
            <p class="text-4xl font-bold text-center text-gray-500 animate-pulse">
              Loading...
            </p>
          </div>

          <!-- Error -->
          <div
            v-else-if="attendanceError"
            class="mt-12 bg-red-50"
          >
            <h3 class="px-4 py-1 text-2xl font-bold text-white bg-red-800">
              Unable to Load Attendance
            </h3>

            <p class="p-4 text-lg font-bold text-red-900">
              {{ attendanceError }}
            </p>
          </div>

          <!-- No Events -->
          <div
            v-else-if="!recentEvents.length"
            class="flex justify-center mt-10"
          >
            No events found.
          </div>

          <!-- Events Table -->
          <table
            v-else
            class="min-w-full shadow-md rounded"
          >
            <thead class="bg-gray-50 text-xl">
              <tr>
                <th class="p-4 text-left">
                  Event Name
                </th>

                <th class="p-4 text-left">
                  Event Date
                </th>

                <th class="p-4 text-left">
                  Number of Attendees
                </th>
              </tr>
            </thead>

            <tbody class="divide-y divide-gray-300">
              <tr
                v-for="event in recentEvents"
                :key="event._id"
              >
                <td class="p-2 text-left">
                  {{ event.name }}
                </td>

                <td class="p-2 text-left">
                  {{ formatDate(event.date) }}
                </td>

                <td class="p-2 text-left">
                  {{ event.attendees?.length || 0 }}
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Attendance Chart -->
          <AttendanceChart
            v-if="
              !attendanceLoading &&
              !attendanceError &&
              recentEvents.length
            "
            :label="labels"
            :chart-data="chartData"
          />
        </div>
      </div>

      <!-- Clients by Zip Code -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div class="ml-10"></div>

        <div class="flex flex-col col-span-2">
          <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
            Clients by Zip Code
          </h1>

          <!-- Loading -->
          <div
            v-if="zipLoading"
            class="mt-10"
          >
            <p class="text-4xl font-bold text-center text-gray-500 animate-pulse">
              Loading...
            </p>
          </div>

          <!-- Error -->
          <div
            v-else-if="zipError"
            class="mt-12 bg-red-50"
          >
            <h3 class="px-4 py-1 text-2xl font-bold text-white bg-red-800">
              Unable to Load Client Data
            </h3>

            <p class="p-4 text-lg font-bold text-red-900">
              {{ zipError }}
            </p>
          </div>

          <!-- No Clients -->
          <div
            v-else-if="!zips.length"
            class="flex justify-center mt-10"
          >
            No clients found.
          </div>

          <!-- Zip Table -->
          <table
            v-else
            class="min-w-full shadow-md rounded"
          >
            <thead class="bg-gray-50 text-xl">
              <tr>
                <th class="p-4 text-left">
                  Zip Number
                </th>

                <th class="p-4 text-left">
                  Client Count
                </th>
              </tr>
            </thead>

            <tbody class="divide-y divide-gray-300">
              <tr
                v-for="zip in zips"
                :key="zip._id"
              >
                <td class="p-2 text-left">
                  {{ zip._id }}
                </td>

                <td class="p-2 text-left">
                  {{ zip.count }}
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Zip Chart -->
          <div
            v-if="
              !zipLoading &&
              !zipError &&
              zips.length
            "
            class="flex justify-center mt-10"
          >
            <ZipChart
              :label="zipLabels"
              :chart-data="zipChartData"
            />
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import AttendanceChart from '../components/barChart.vue'
import ZipChart from '../components/donutZipChart.vue'

import {
  getAttendance,
  getClientsByZipCode
} from '../api/api'

import { useApi } from '../composables/useApi'

const recentEvents = ref([])
const zips = ref([])

const labels = ref([])
const chartData = ref([])

const zipLabels = ref([])
const zipChartData = ref([])

/*
 * F2 - Attendance API
 */
const {
  data: attendanceData,
  loading: attendanceLoading,
  error: attendanceError,
  execute: executeAttendance
} = useApi(getAttendance)

/*
 * F2 - Zip Code API
 */
const {
  data: zipData,
  loading: zipLoading,
  error: zipError,
  execute: executeZip
} = useApi(getClientsByZipCode)

/*
 * Watch attendance API data.
 */
watch(attendanceData, (newData) => {
  const attendance = Array.isArray(newData)
    ? newData
    : []

  recentEvents.value = attendance

  labels.value = attendance.map(
    (item) =>
      `${item.name} (${formatDate(item.date)})`
  )

  chartData.value = attendance.map(
    (item) => item.attendees?.length || 0
  )
})

/*
 * Watch zip API data.
 */
watch(zipData, (newData) => {
  const zipResults = Array.isArray(newData)
    ? newData
    : []

  zips.value = zipResults

  zipLabels.value = zipResults.map(
    (item) => item._id
  )

  zipChartData.value = zipResults.map(
    (item) => item.count
  )
})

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

const getAttendanceData = async () => {
  try {
    await executeAttendance()
  } catch (err) {
    // Error is stored automatically by useApi
  }
}

const getZipData = async () => {
  try {
    await executeZip()
  } catch (err) {
    // Error is stored automatically by useApi
  }
}

onMounted(() => {
  getAttendanceData()
  getZipData()
})
</script>