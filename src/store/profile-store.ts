import { create } from "zustand"
import axiosInstance from "@/services/api"

type UserRole = "student" | "staff"

export interface SelfProfile {
  firstName: string
  lastName: string
  middleName: string | null
  email: string
  uin: string
  userName: string | null
  phoneNumber: string | null
  address: string | null
  gender: string | null
  profilePicture: string | null
}

interface ProfileState {
  isLoading: boolean
  error: string | null
}

interface CompleteProfileParams {
  userRole: UserRole
  formData: {
    userName?: string
    phoneNumber: string
    address: string
    gender: string
    dateOfBirth?: string
    sessionAdmitted?: string
    birthCertificate?: File | null
    previousResult?: File | null
    profilePicture?: File | null
  }
}

interface ProfileStore extends ProfileState {
  getSelfProfile: () => Promise<SelfProfile>
  updateSelfProfile: (data: FormData) => Promise<SelfProfile>
  completeProfile: (params: CompleteProfileParams) => Promise<{ success: boolean; message?: string }>
  clearError: () => void
}

export const useProfileStore = create<ProfileStore>((set) => ({
  isLoading: false,
  error: null,

  getSelfProfile: async () => (await axiosInstance.get<SelfProfile>("/Profile/me")).data,
  updateSelfProfile: async (data) => (await axiosInstance.put<{ data: SelfProfile }>("/Profile/me", data)).data.data,

  completeProfile: async ({ userRole, formData }) => {
    set({ isLoading: true, error: null })

    try {
      const submitData = new FormData()

      if (userRole === "student") {
        submitData.append("PhoneNumber", formData.phoneNumber)
        submitData.append("Address", formData.address)
        submitData.append("Gender", formData.gender)
        if (formData.dateOfBirth) submitData.append("DateOfBirth", formData.dateOfBirth)
        submitData.append("SessionAdmitted", formData.sessionAdmitted || "")

        if (formData.birthCertificate) {
          submitData.append("BirthCertificate", formData.birthCertificate)
        }

        if (formData.previousResult) {
          submitData.append("PreviousResult", formData.previousResult)
        }

        if (formData.profilePicture) {
          submitData.append("ProfilePicture", formData.profilePicture)
        }

        const response = await axiosInstance.put("/Student/complete-profile", submitData, {
          headers: { "Content-Type": "multipart/form-data" },
        })

        const payload = response.data
        set({ isLoading: false, error: null })
        return { success: Boolean(payload?.success), message: payload?.message }
      }

      submitData.append("PhoneNumber", formData.phoneNumber)
      submitData.append("Address", formData.address)
      submitData.append("Gender", formData.gender)
      if (formData.userName) submitData.append("UserName", formData.userName)

      if (formData.profilePicture) {
        submitData.append("ProfilePicture", formData.profilePicture)
      }

      const response = await axiosInstance.put("/Staff/complete-profile", submitData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      const payload = response.data
      set({ isLoading: false, error: null })
      return { success: Boolean(payload?.success), message: payload?.message }
    } catch (error: any) {
      const message = error.response?.data?.message || "An error occurred while updating profile"
      set({ isLoading: false, error: message })
      throw new Error(message)
    }
  },

  clearError: () => set({ error: null }),
}))
