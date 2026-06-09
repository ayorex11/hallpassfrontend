import { defineStore } from 'pinia'
import { hostelAPI } from '../services/api'

export const useHostelsStore = defineStore('hostels', {
  state: () => ({
    hostels: [],
    currentHostel: null,
    floors: [],
    currentFloor: null,
    rooms: [],
    currentRoom: null,
    beds: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchHostels() {
      this.loading = true
      this.error = null
      try {
        const { data } = await hostelAPI.list()
        this.hostels = Array.isArray(data) ? data : data.results || []
      } catch (e) {
        this.error = e.response?.data?.detail || 'Failed to load hostels'
        throw e
      } finally {
        this.loading = false
      }
    },

    async fetchHostelDetail(id) {
      this.loading = true
      this.error = null
      try {
        const { data } = await hostelAPI.detail(id)
        this.currentHostel = data
        return data
      } catch (e) {
        this.error = e.response?.data?.detail || 'Failed to load hostel'
        throw e
      } finally {
        this.loading = false
      }
    },

    async fetchFloors(hostelId) {
      const { data } = await hostelAPI.floors(hostelId)
      this.floors = Array.isArray(data) ? data : data.results || []
      if (this.floors.length && !this.currentFloor) {
        this.currentFloor = this.floors[0]
      }
      return this.floors
    },

    async fetchRooms(hostelId, floorId) {
      this.loading = true
      try {
        const { data } = await hostelAPI.rooms(hostelId, floorId)
        this.rooms = Array.isArray(data) ? data : data.results || []
        return this.rooms
      } finally {
        this.loading = false
      }
    },

    setCurrentFloor(floor) {
      this.currentFloor = floor
    },

    async fetchRoomDetail(roomId) {
      this.loading = true
      this.error = null
      try {
        const { data } = await hostelAPI.roomDetail(roomId)
        this.currentRoom = data
        return data
      } catch (e) {
        this.error = e.response?.data?.detail || 'Failed to load room'
        throw e
      } finally {
        this.loading = false
      }
    },

    async fetchRoomBeds(roomId) {
      const { data } = await hostelAPI.roomBeds(roomId)
      this.beds = Array.isArray(data) ? data : data.results || []
      return this.beds
    },

    reset() {
      this.currentHostel = null
      this.floors = []
      this.currentFloor = null
      this.rooms = []
      this.currentRoom = null
      this.beds = []
    },
  },
})
