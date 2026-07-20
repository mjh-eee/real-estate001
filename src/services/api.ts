import { User, Property, Blog, BlogComment, Message, Notification, Review, Invoice, Coupon, AnalyticsData } from "../types";

const API_BASE = "/api";

class ApiService {
  private getToken(): string | null {
    return localStorage.getItem("elite_token");
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    const token = this.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const mergedOptions: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...(options.headers || {}),
      },
    };

    const response = await fetch(url, mergedOptions);
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || `Request failed with status ${response.status}`);
    }
    return response.json();
  }

  // Auth API
  async login(credentials: any): Promise<{ user: User; token: string }> {
    const res = await this.request<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    localStorage.setItem("elite_token", res.token);
    localStorage.setItem("elite_user", JSON.stringify(res.user));
    return res;
  }

  async register(data: any): Promise<{ user: User; token: string }> {
    const res = await this.request<{ user: User; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    localStorage.setItem("elite_token", res.token);
    localStorage.setItem("elite_user", JSON.stringify(res.user));
    return res;
  }

  async logout(): Promise<void> {
    localStorage.removeItem("elite_token");
    localStorage.removeItem("elite_user");
  }

  async getProfile(): Promise<{ user: User }> {
    return this.request<{ user: User }>("/auth/profile");
  }

  async updateProfile(data: any): Promise<{ user: User }> {
    const res = await this.request<{ user: User }>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    localStorage.setItem("elite_user", JSON.stringify(res.user));
    return res;
  }

  async forgotPassword(email: string): Promise<{ message: string; otp: string }> {
    return this.request<{ message: string; otp: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async verifyOtp(email: string, otp: string): Promise<any> {
    return this.request<any>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ email, otp }),
    });
  }

  async resetPassword(data: any): Promise<any> {
    return this.request<any>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Properties API
  async getProperties(params: Record<string, string> = {}): Promise<Property[]> {
    const qs = new URLSearchParams(params).toString();
    return this.request<Property[]>(`/properties?${qs}`);
  }

  async getProperty(id: string): Promise<Property> {
    return this.request<Property>(`/properties/${id}`);
  }

  async createProperty(data: any): Promise<Property> {
    return this.request<Property>("/properties", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateProperty(id: string, data: any): Promise<Property> {
    return this.request<Property>(`/properties/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteProperty(id: string): Promise<any> {
    return this.request<any>(`/properties/${id}`, {
      method: "DELETE",
    });
  }

  async submitReview(propertyId: string, review: any): Promise<Review> {
    return this.request<Review>(`/properties/${propertyId}/reviews`, {
      method: "POST",
      body: JSON.stringify(review),
    });
  }

  async approveProperty(id: string): Promise<Property> {
    return this.request<Property>(`/admin/properties/${id}/approve`, {
      method: "POST",
    });
  }

  async rejectProperty(id: string): Promise<Property> {
    return this.request<Property>(`/admin/properties/${id}/reject`, {
      method: "POST",
    });
  }

  // Blogs API
  async getBlogs(): Promise<Blog[]> {
    return this.request<Blog[]>("/blogs");
  }

  async getBlog(id: string): Promise<Blog> {
    return this.request<Blog>(`/blogs/${id}`);
  }

  async createBlogComment(blogId: string, comment: any): Promise<BlogComment> {
    return this.request<BlogComment>(`/blogs/${blogId}/comments`, {
      method: "POST",
      body: JSON.stringify(comment),
    });
  }

  async likeBlog(blogId: string): Promise<{ likes: number }> {
    return this.request<{ likes: number }>(`/blogs/${blogId}/like`, {
      method: "POST",
    });
  }

  async createBlog(data: any): Promise<Blog> {
    return this.request<Blog>("/blogs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Chat API
  async getMessages(chatWithUserId: string): Promise<Message[]> {
    return this.request<Message[]>(`/chat/messages?chatWithUserId=${chatWithUserId}`);
  }

  async sendMessage(receiverId: string, content: string, image?: string): Promise<Message> {
    return this.request<Message>("/chat/messages", {
      method: "POST",
      body: JSON.stringify({ receiverId, content, image }),
    });
  }

  async markMessagesRead(chatWithUserId: string): Promise<any> {
    return this.request<any>("/chat/read", {
      method: "POST",
      body: JSON.stringify({ chatWithUserId }),
    });
  }

  // Subscription API
  async checkoutSubscription(data: any): Promise<{ success: boolean; subscription: any; invoice: Invoice }> {
    return this.request<{ success: boolean; subscription: any; invoice: Invoice }>("/subscriptions/checkout", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async cancelSubscription(): Promise<any> {
    return this.request<any>("/subscriptions/cancel", {
      method: "POST",
    });
  }

  async getInvoices(): Promise<Invoice[]> {
    return this.request<Invoice[]>("/subscriptions/invoices");
  }

  // General API
  async getAgents(): Promise<any[]> {
    return this.request<any[]>("/users/agents");
  }

  async getNotifications(): Promise<Notification[]> {
    return this.request<Notification[]>("/notifications");
  }

  async markNotificationRead(id: string): Promise<any> {
    return this.request<any>(`/notifications/${id}/read`, {
      method: "POST",
    });
  }

  // Admin Analytics
  async getAdminAnalytics(): Promise<AnalyticsData> {
    return this.request<AnalyticsData>("/admin/analytics");
  }

  // Gemini AI AI Assistant
  async queryAIAssistant(prompt: string): Promise<{ text: string }> {
    return this.request<{ text: string }>("/gemini/assistant", {
      method: "POST",
      body: JSON.stringify({ prompt }),
    });
  }

  async generateDescription(specs: any): Promise<{ description: string }> {
    return this.request<{ description: string }>("/gemini/generate-description", {
      method: "POST",
      body: JSON.stringify(specs),
    });
  }
}

export const api = new ApiService();
