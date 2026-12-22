export type VenueProfile = {
  name: string
  venueType: string
  logoUrl: string | null
  primaryColor: string
  secondaryColor: string
  capacity: number | null
  dogFriendly: boolean
}

export let mockProfile: VenueProfile = {
  name: 'The Jazz Room',
  venueType: 'Music Venue',
  logoUrl: null,
  primaryColor: '#7C3AED',
  secondaryColor: '#EC4899',
  capacity: 120,
  dogFriendly: false,
}

export const updateProfile = (updates: Partial<VenueProfile>) => {
  mockProfile = { ...mockProfile, ...updates }
}
