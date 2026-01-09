/**
 * User Service
 * Handles all user-related API calls and business logic
 */

import { apiClient } from '@/lib/api/client';

const API_ENDPOINT = '/users';

export interface UserResponse { 
        identifier: string;
        gender: number;
        raising_amount: number; 
}

export interface CreateUserRequest {
  // TODO: Define create request type
  [key: string]: unknown;
}

export interface UpdateUserRequest {
  // TODO: Define update request type
  [key: string]: unknown;
}

class UserService {
  /**
   * Get all users
   */
  async getAll(): Promise<UserResponse[]> {
    try {
      const res= await fetch(`http://localhost:8888/collecting-piglets?farm_id=2caa7c50-682a-4b58-80e9-329a1305dec1&id=38ce7c3b-1674-4901-a297-3f3b3afb73b6`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN}`,
        },
      }).then(res => res.json());
      return res.data.results.piglets;
    } catch (error) {
      console.error(`Error fetching users:`, error);
      throw error;
    }
  }

  /**
   * Get user by ID
   */
  async getById(id: string): Promise<UserResponse> {
    try {
      return await apiClient.get<UserResponse>(`${API_ENDPOINT}/${id}`);
    } catch (error) {
      console.error(`Error fetching user:`, error);
      throw error;
    }
  }

  /**
   * Create new user
   */
  async create(payload: CreateUserRequest): Promise<UserResponse> {
    try {
      return await apiClient.post<UserResponse>(`${API_ENDPOINT}`, payload);
    } catch (error) {
      console.error(`Error creating user:`, error);
      throw error;
    }
  }

  /**
   * Update user
   */
  async update(
    id: string,
    payload: UpdateUserRequest
  ): Promise<UserResponse> {
    try {
      return await apiClient.put<UserResponse>(`${API_ENDPOINT}/${id}`, payload);
    } catch (error) {
      console.error(`Error updating user:`, error);
      throw error;
    }
  }

  /**
   * Delete user
   */
  async delete(id: string): Promise<void> {
    try {
      await apiClient.delete<void>(`${API_ENDPOINT}/${id}`);
    } catch (error) {
      console.error(`Error deleting user:`, error);
      throw error;
    }
  }
}

// Export singleton instance
export const userService = new UserService();
export default userService;
