<template>
    <div class="w-full">
      <table class="min-w-full shadow-md rounded">
        <thead class="bg-gray-50 text-xl">
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              class="p-4 text-left cursor-pointer select-none"
              @click="sortBy(column.key)"
            >
              {{ column.label }}
  
              <span v-if="sortKey === column.key">
                <span v-if="sortDirection === 'asc'">▲</span>
                <span v-else-if="sortDirection === 'desc'">▼</span>
              </span>
            </th>
          </tr>
        </thead>
  
        <tbody class="divide-y divide-gray-300">
          <tr
            v-for="(row, index) in paginatedRows"
            :key="row._id || index"
            class="cursor-pointer hover:bg-gray-100"
            @click="$emit('row-click', row)"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="p-4 text-left"
            >
              {{ getValue(row, column.key) }}
            </td>
          </tr>
        </tbody>
      </table>
  
      <!-- No Results -->
      <div
        v-if="sortedRows.length === 0"
        class="text-center p-6 text-gray-500"
      >
        No results
      </div>
  
      <!-- Pagination -->
      <div
        v-if="sortedRows.length > 0"
        class="flex justify-between items-center mt-4"
      >
        <button
          type="button"
          class="border border-red-700 text-red-700 bg-white rounded px-4 py-2 disabled:opacity-50"
          :disabled="currentPage === 1"
          @click="previousPage"
        >
          Previous
        </button>
  
        <span>
          Page {{ currentPage }} of {{ totalPages }}
        </span>
  
        <button
          type="button"
          class="border border-red-700 text-red-700 bg-white rounded px-4 py-2 disabled:opacity-50"
          :disabled="currentPage === totalPages"
          @click="nextPage"
        >
          Next
        </button>
      </div>
    </div>
  </template>
  
  <script setup>
  import {
    ref,
    computed,
    watch
  } from 'vue'
  
  const props = defineProps({
    columns: {
      type: Array,
      required: true
    },
  
    rows: {
      type: Array,
      required: true
    },
  
    pageSize: {
      type: Number,
      default: 5
    }
  })
  
  defineEmits(['row-click'])
  
  const sortKey = ref('')
  const sortDirection = ref('')
  const currentPage = ref(1)
  
  /*
   * Get nested values.
   *
   * Example:
   * address.city
   * phoneNumber.primary
   */
  const getValue = (row, key) => {
    return key.split('.').reduce(
      (value, property) => value?.[property],
      row
    ) ?? ''
  }
  
  /*
   * Three-state sorting:
   *
   * First click  = ascending
   * Second click = descending
   * Third click  = unsorted
   */
  const sortBy = (key) => {
    if (sortKey.value !== key) {
      sortKey.value = key
      sortDirection.value = 'asc'
    } else if (sortDirection.value === 'asc') {
      sortDirection.value = 'desc'
    } else if (sortDirection.value === 'desc') {
      sortKey.value = ''
      sortDirection.value = ''
    }
  
    currentPage.value = 1
  }
  
  const sortedRows = computed(() => {
    const rowsCopy = [...props.rows]
  
    if (!sortKey.value || !sortDirection.value) {
      return rowsCopy
    }
  
    return rowsCopy.sort((a, b) => {
      const firstValue = getValue(
        a,
        sortKey.value
      )
  
      const secondValue = getValue(
        b,
        sortKey.value
      )
  
      const comparison = String(firstValue)
        .localeCompare(
          String(secondValue),
          undefined,
          {
            numeric: true,
            sensitivity: 'base'
          }
        )
  
      return sortDirection.value === 'asc'
        ? comparison
        : -comparison
    })
  })
  
  const totalPages = computed(() => {
    return Math.max(
      1,
      Math.ceil(
        sortedRows.value.length / props.pageSize
      )
    )
  })
  
  const paginatedRows = computed(() => {
    const start =
      (currentPage.value - 1) * props.pageSize
  
    const end = start + props.pageSize
  
    return sortedRows.value.slice(start, end)
  })
  
  const previousPage = () => {
    if (currentPage.value > 1) {
      currentPage.value--
    }
  }
  
  const nextPage = () => {
    if (currentPage.value < totalPages.value) {
      currentPage.value++
    }
  }
  
  /*
   * Return to page 1 when the rows change,
   * such as after a search.
   */
  watch(
    () => props.rows,
    () => {
      currentPage.value = 1
    },
    {
      deep: true
    }
  )
  </script>