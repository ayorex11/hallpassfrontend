import { defineStore } from 'pinia'
import { adminAPI, hostelAPI } from '../services/api'

export const useAdminStore = defineStore('admin', {
  state: () => ({
    hostels: [],
    floors: [],
    rooms: [],
    beds: [],
    selectedHostelId: null,
    selectedFloorId: null,
    selectedRoomId: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchHostels() {
      this.loading = true
      try {
        const { data } = await hostelAPI.list()
        this.hostels = Array.isArray(data) ? data : []
        return this.hostels
      } finally {
        this.loading = false
      }
    },

    async fetchFloors(hostelId) {
      const { data } = await hostelAPI.floors(hostelId)
      this.floors = Array.isArray(data) ? data : []
      this.selectedHostelId = hostelId
      return this.floors
    },

    async fetchRooms(hostelId, floorId) {
      const { data } = await hostelAPI.rooms(hostelId, floorId)
      this.rooms = Array.isArray(data) ? data : []
      this.selectedFloorId = floorId
      return this.rooms
    },

    async fetchBeds(roomId) {
      const { data } = await hostelAPI.roomBeds(roomId)
      this.beds = Array.isArray(data) ? data : []
      this.selectedRoomId = roomId
      return this.beds
    },

    async createHostel(payload) {
      const { data } = await adminAPI.createHostel(payload)
      await this.fetchHostels()
      return data
    },

    async createFloor(hostelId, payload) {
      const { data } = await adminAPI.createFloor(hostelId, payload)
      await this.fetchFloors(hostelId)
      return data
    },

    async createRoom(floorId, payload) {
      const { data } = await adminAPI.createRoom(floorId, payload)
      if (this.selectedHostelId && this.selectedFloorId) {
        await this.fetchRooms(this.selectedHostelId, this.selectedFloorId)
      }
      return data
    },

    async createBeds(roomId, labels) {
      const payload = labels.length === 1 ? { bed_label: labels[0] } : { beds: labels }
      const { data } = await adminAPI.createBeds(roomId, payload)
      await this.fetchBeds(roomId)
      return data
    },

    async createPorter(payload) {
      const { data } = await adminAPI.createPorter(payload)
      return data
    },
  },
})
