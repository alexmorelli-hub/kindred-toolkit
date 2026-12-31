import { create } from 'zustand';

const COLORS = ['green', 'purple', 'orange', 'red', 'blue', 'yellow'];

export const useDatePlanStore = create((set, get) => ({
  selectedVenues: [],
  colorIndex: 0,
  activeCategory: null,
  dateTime: { date: null, period: 'Evening' },
  spendFilter: 'C',
  userLocation: null,

  setCategory: (category) => set({ activeCategory: category }),

  addVenue: (venue) => {
    const state = get();
    const color = COLORS[state.selectedVenues.length % COLORS.length];
    set({
      selectedVenues: [
        ...state.selectedVenues,
        { ...venue, color, order: state.selectedVenues.length + 1 }
      ],
      colorIndex: state.colorIndex + 1,
      activeCategory: null,
    });
  },

  removeVenue: (id) => set((state) => ({
    selectedVenues: state.selectedVenues.filter(v => v.id !== id)
  })),

  setSpend: (spend) => set({ spendFilter: spend }),
  setDateTime: (dateTime) => set({ dateTime }),
  resetPlan: () => set({
    selectedVenues: [],
    colorIndex: 0,
    activeCategory: null,
  }),
}));
