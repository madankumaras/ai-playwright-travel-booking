import dotenv from 'dotenv';

dotenv.config();

/**
 * APIUtils — REST API utility for travel booking API tests
 */
export class APIUtils {
  private baseUrl: string;
  private authToken: string | null = null;

  constructor() {
    this.baseUrl = process.env.API_BASE_URL || 'https://api.demo-travel.example.com';
  }

  /**
   * Set base URL for API calls
   */
  setBaseUrl(url: string): void {
    this.baseUrl = url;
  }

  /**
   * Set authentication token
   */
  setAuthToken(token: string): void {
    this.authToken = token;
  }

  /**
   * Get authentication token
   */
  getAuthToken(): string | null {
    return this.authToken;
  }

  /**
   * Login and get authentication token
   */
  async loginAndGetToken(email: string, password: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error(`Login failed: ${response.statusText}`);
    }

    const data = (await response.json()) as { token?: string };
    this.authToken = data.token || null;
    return this.authToken || '';
  }

  /**
   * Make GET request
   */
  async get<T>(path: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`GET request failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Make POST request
   */
  async post<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`POST request failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Make PUT request
   */
  async put<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`PUT request failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Make PATCH request
   */
  async patch<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`PATCH request failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Make DELETE request
   */
  async delete<T>(path: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`DELETE request failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get headers for API requests
   */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    return headers;
  }

  /**
   * Search flights
   */
  async searchFlights(params: {
    origin: string;
    destination: string;
    departureDate: string;
    returnDate?: string;
    passengers?: number;
  }): Promise<unknown> {
    const queryString = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) queryString.append(key, String(value));
    });
    return this.get(`/flights/search?${queryString}`);
  }

  /**
   * Get flight details
   */
  async getFlightDetails(flightId: string): Promise<unknown> {
    return this.get(`/flights/${flightId}`);
  }

  /**
   * Search hotels
   */
  async searchHotels(params: {
    location: string;
    checkInDate: string;
    checkOutDate: string;
    guests?: number;
    rooms?: number;
  }): Promise<unknown> {
    const queryString = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) queryString.append(key, String(value));
    });
    return this.get(`/hotels/search?${queryString}`);
  }

  /**
   * Get hotel details
   */
  async getHotelDetails(hotelId: string): Promise<unknown> {
    return this.get(`/hotels/${hotelId}`);
  }

  /**
   * Create booking
   */
  async createBooking(bookingData: unknown): Promise<unknown> {
    return this.post('/bookings', bookingData);
  }

  /**
   * Get booking details
   */
  async getBookingDetails(bookingId: string): Promise<unknown> {
    return this.get(`/bookings/${bookingId}`);
  }

  /**
   * Update booking
   */
  async updateBooking(bookingId: string, data: unknown): Promise<unknown> {
    return this.put(`/bookings/${bookingId}`, data);
  }

  /**
   * Cancel booking
   */
  async cancelBooking(bookingId: string): Promise<unknown> {
    return this.delete(`/bookings/${bookingId}`);
  }

  /**
   * Process payment
   */
  async processPayment(paymentData: unknown): Promise<unknown> {
    return this.post('/payments', paymentData);
  }

  /**
   * Get user trips
   */
  async getUserTrips(): Promise<unknown> {
    return this.get('/users/trips');
  }

  /**
   * Apply promo code
   */
  async applyPromoCode(code: string): Promise<unknown> {
    return this.post('/promo-codes/validate', { code });
  }

  /**
   * Get available seats
   */
  async getAvailableSeats(flightId: string): Promise<unknown> {
    return this.get(`/flights/${flightId}/seats`);
  }

  /**
   * Get available rooms
   */
  async getAvailableRooms(hotelId: string, checkInDate: string, checkOutDate: string): Promise<unknown> {
    return this.get(
      `/hotels/${hotelId}/rooms?checkInDate=${checkInDate}&checkOutDate=${checkOutDate}`
    );
  }
}
