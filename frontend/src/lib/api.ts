const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1").replace(/\/$/, "")
const ACCESS_KEY = "vornex_access"
const REFRESH_KEY = "vornex_refresh"

export type ProductImage = { image_url: string; alt_text: string; is_primary: boolean; sort_order: number }
export type Product = {
  name: string; slug: string; brand: { name: string; slug: string; website: string; logo_url: string }
  category: { name: string; slug: string; description: string; image_url: string }
  model_number: string; sku: string; summary: string; description?: string
  specifications?: Record<string, string | number | boolean>; price: string; currency: string; price_basis: "manufacturer_list" | "retailer_observed" | "demo"
  compare_at_price?: string | null; stock_status: "in_stock" | "low_stock" | "out_of_stock" | "preorder" | "demo" | "unknown"
  stock_quantity?: number; primary_image: ProductImage | null; images?: ProductImage[]
  is_featured: boolean; source_url: string; source_checked_at: string
}
export type Paginated<T> = { count: number; next: string | null; previous: string | null; results: T[] }
export type Account = { id: number; username: string; email: string; first_name: string; last_name: string; role: "customer" | "staff" | "admin" }
export type CartItem = { id: number; product: number; product_name: string; product_slug: string; unit_price: string; currency: string; quantity: number }
export type Cart = { id: number; items: CartItem[]; updated_at: string }

type TokenPair = { access: string; refresh: string; user?: Account }
function saveTokens(tokens: TokenPair) {
  sessionStorage.setItem(ACCESS_KEY, tokens.access)
  sessionStorage.setItem(REFRESH_KEY, tokens.refresh)
}
export function clearTokens() {
  sessionStorage.removeItem(ACCESS_KEY)
  sessionStorage.removeItem(REFRESH_KEY)
}
export function hasSession() { return Boolean(sessionStorage.getItem(ACCESS_KEY)) }

async function refreshAccess(): Promise<string | null> {
  const refresh = sessionStorage.getItem(REFRESH_KEY)
  if (!refresh) return null
  const response = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refresh }),
  })
  if (!response.ok) { clearTokens(); return null }
  const data = await response.json() as { access: string; refresh?: string }
  sessionStorage.setItem(ACCESS_KEY, data.access)
  if (data.refresh) sessionStorage.setItem(REFRESH_KEY, data.refresh)
  return data.access
}
async function request<T>(path: string, options: RequestInit = {}, signal?: AbortSignal): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set("Accept", "application/json")
  if (options.body) headers.set("Content-Type", "application/json")
  const access = sessionStorage.getItem(ACCESS_KEY)
  if (access) headers.set("Authorization", `Bearer ${access}`)
  let response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers, signal })
  if (response.status === 401 && sessionStorage.getItem(REFRESH_KEY)) {
    const nextAccess = await refreshAccess()
    if (nextAccess) {
      headers.set("Authorization", `Bearer ${nextAccess}`)
      response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers, signal })
    }
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => ({})) as { detail?: string; password?: string[]; username?: string[]; email?: string[] }
    const message = payload.detail || payload.password?.[0] || payload.username?.[0] || payload.email?.[0] || `Request failed (${response.status})`
    throw new Error(message)
  }
  return response.status === 204 ? undefined as T : response.json() as Promise<T>
}
export function login(username: string, password: string) {
  return request<TokenPair>("/auth/token/", { method: "POST", body: JSON.stringify({ username, password }) }).then((tokens) => { saveTokens(tokens); return fetchCurrentUser() })
}
export function register(data: { username: string; email: string; password: string; first_name?: string; last_name?: string }) {
  return request<TokenPair>("/auth/register/", { method: "POST", body: JSON.stringify(data) }).then((tokens) => { saveTokens(tokens); return tokens.user as Account })
}
export function logout() { clearTokens() }
export function fetchCurrentUser() { return request<Account>("/auth/me/") }
export function fetchProducts(signal?: AbortSignal, filters: { search?: string; category?: string } = {}) {
  const params = new URLSearchParams({ page_size: "24" })
  if (filters.search) params.set("search", filters.search)
  if (filters.category) params.set("category", filters.category.toLowerCase().replaceAll(" ", "-"))
  return request<Paginated<Product>>("/products/?" + params.toString(), {}, signal)
}
export function fetchProduct(slug: string, signal?: AbortSignal) {
  return request<Product>(`/products/${encodeURIComponent(slug)}/`, {}, signal)
}
export function fetchCart() { return request<Cart>("/cart/") }
export function addToCart(product_slug: string, quantity = 1) {
  return request<Cart>("/cart/", { method: "POST", body: JSON.stringify({ product_slug, quantity }) })
}
export function updateCartItem(item_id: number, quantity: number) {
  return request<Cart>(`/cart/items/${item_id}/`, { method: "PATCH", body: JSON.stringify({ quantity }) })
}
export function removeCartItem(item_id: number) { return request<Cart>(`/cart/items/${item_id}/`, { method: "DELETE" }) }
export function checkoutDemo() {
  return request<{ notice: string; order: { reference: string; total: string; currency: string; status: string } }>("/checkout/demo/", { method: "POST", body: JSON.stringify({}) })
}
export function fetchOrders() { return request<Array<{ reference: string; status: string; total: string; currency: string; is_demo: boolean; created_at: string }>>("/orders/") }
