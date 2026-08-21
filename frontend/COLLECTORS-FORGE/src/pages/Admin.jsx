import { useState, useEffect } from "react";
import api, { resolveImageUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  name: "",
  series: "",
  price: "",
  edition: "",
  condition: "Mint in Box",
  image: "",
  badge: "",
  description: "",
  stock: 10,
};

const EMPTY_BLOG_FORM = { title: "", content: "", coverImage: "" };

export default function Admin() {
  const { user } = useAuth();

  const [tab, setTab] = useState("products"); // products | users | messages | blogs | orders
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ productCount: 0, userCount: 0, messageCount: 0, pendingBlogCount: 0, pendingProductCount: 0, communityListingCount: 0, adminCount: 0, orderCount: 0 });

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [blogForm, setBlogForm] = useState(EMPTY_BLOG_FORM);
  const [showBlogForm, setShowBlogForm] = useState(false);
  const [blogSubmitting, setBlogSubmitting] = useState(false);
  const [editingBlogId, setEditingBlogId] = useState(null);
  const [blogImageFile, setBlogImageFile] = useState(null);
  const [blogImagePreview, setBlogImagePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [productSearch, setProductSearch] = useState("");
  const [productSourceFilter, setProductSourceFilter] = useState("all"); // all | official | community
  const [userSearch, setUserSearch] = useState("");
  const [messageSearch, setMessageSearch] = useState("");
  const [blogSearch, setBlogSearch] = useState("");

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [statsRes, productsRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/products"),
      ]);
      setStats(statsRes.data);
      setProducts(productsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load admin data. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers() {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load users.");
    }
  }

  async function setUserRole(id, role) {
    try {
      await api.patch(`/admin/users/${id}/role`, { role });
      setMessage(role === "admin" ? "User promoted to admin." : "Admin demoted to user.");
      loadUsers();
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update user role.");
    }
  }

  async function handleUserDelete(id) {
    if (!window.confirm("Delete this user? This cannot be undone.")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setMessage("User deleted.");
      loadUsers();
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete user.");
    }
  }

  async function loadMessages() {
    try {
      const res = await api.get("/admin/messages");
      setMessages(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load messages.");
    }
  }

  async function loadBlogs() {
    try {
      const res = await api.get("/admin/blogs");
      setBlogs(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load blogs.");
    }
  }

  async function loadOrders() {
    try {
      const res = await api.get("/admin/orders");
      setOrders(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load orders.");
    }
  }

  async function setOrderStatus(id, status) {
    try {
      await api.patch(`/admin/orders/${id}/status`, { status });
      loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update order status.");
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (tab === "users") loadUsers();
    if (tab === "messages") loadMessages();
    if (tab === "blogs") loadBlogs();
    if (tab === "orders") loadOrders();
  }, [tab]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function startEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      series: product.series || "",
      price: product.price || "",
      edition: product.edition || "",
      condition: product.condition || "",
      image: product.image || "",
      badge: product.badge || "",
      description: product.description || "",
      stock: product.stock ?? 10,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setMessage("Product updated successfully.");
      } else {
        await api.post("/products", payload);
        setMessage("Product added successfully.");
      }
      resetForm();
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    try {
      await api.delete(`/products/${id}`);
      setMessage("Product deleted.");
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete product.");
    }
  }

  async function setProductStatus(id, status) {
    try {
      await api.patch(`/admin/products/${id}/status`, { status });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update listing status.");
    }
  }

  function resetBlogForm() {
    setBlogForm(EMPTY_BLOG_FORM);
    setBlogImageFile(null);
    setBlogImagePreview("");
    setEditingBlogId(null);
    setShowBlogForm(false);
  }

  function handleBlogEdit(b) {
    setEditingBlogId(b._id);
    setBlogForm({ title: b.title, content: b.content, coverImage: b.coverImage || "" });
    setBlogImageFile(null);
    setBlogImagePreview(b.coverImage ? resolveImageUrl(b.coverImage) : "");
    setShowBlogForm(true);
    setError("");
    setMessage("");
  }

  function handleBlogImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, JPEG, PNG, and WebP images are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image is too large. Maximum size is 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setBlogImageFile(file);
    setBlogImagePreview(URL.createObjectURL(file));
  }

  async function handleBlogSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!blogForm.title || !blogForm.content) {
      setError("Please fill in the blog title and content.");
      return;
    }

    const formData = new FormData();
    formData.append("title", blogForm.title);
    formData.append("content", blogForm.content);
    if (blogImageFile) {
      formData.append("coverImage", blogImageFile);
    }

    setBlogSubmitting(true);
    try {
      if (editingBlogId) {
        await api.put(`/admin/blogs/${editingBlogId}`, formData);
        setMessage("Blog updated.");
      } else {
        await api.post("/admin/blogs", formData);
        setMessage("Official Team-Forge blog published.");
      }
      resetBlogForm();
      loadBlogs();
    } catch (err) {
      setError(err.response?.data?.message || (editingBlogId ? "Could not update blog." : "Could not publish blog."));
    } finally {
      setBlogSubmitting(false);
    }
  }

  async function setBlogStatus(id, status) {
    try {
      await api.patch(`/admin/blogs/${id}/status`, { status });
      loadBlogs();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update blog status.");
    }
  }

  async function handleBlogDelete(id) {
    if (!window.confirm("Delete this blog permanently? This cannot be undone.")) return;
    try {
      await api.delete(`/admin/blogs/${id}`);
      setMessage("Blog deleted.");
      loadBlogs();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete blog.");
    }
  }

  const inputStyle = { marginBottom: "0.9rem" };

  const filteredProducts = products.filter((p) => {
    const matchesSource =
      productSourceFilter === "all" ||
      (productSourceFilter === "official" && p.isOfficial) ||
      (productSourceFilter === "community" && !p.isOfficial);
    const q = productSearch.trim().toLowerCase();
    const matchesSearch = !q || p.name?.toLowerCase().includes(q) || p.series?.toLowerCase().includes(q);
    return matchesSource && matchesSearch;
  });

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    return !q || u.username?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
  });

  const filteredMessages = messages.filter((m) => {
    const q = messageSearch.trim().toLowerCase();
    return !q || m.name?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q) || m.subject?.toLowerCase().includes(q);
  });

  const filteredBlogs = blogs.filter((b) => {
    const q = blogSearch.trim().toLowerCase();
    return !q || b.title?.toLowerCase().includes(q) || b.authorName?.toLowerCase().includes(q);
  });

  return (
    <div style={{ position: "relative", zIndex: 2, padding: "3rem 1.5rem", minHeight: "80vh" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.6rem,4vw,2.5rem)",
            background: "linear-gradient(135deg, #fff, var(--neon-cyan), var(--neon-pink))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginBottom: "0.3rem",
          }}
        >
          Admin Panel
        </h1>
        <p style={{ color: "rgba(224,224,240,0.5)", fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
          Logged in as {user?.username} ({user?.email})
        </p>

        {/* STATS */}
        <div className="row g-3 my-3">
          <div className="col-6 col-md-3">
            <div style={{ border: "1px solid rgba(0,245,255,0.25)", background: "var(--dark-card)", padding: "1.2rem", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-tech)", fontSize: "2rem", color: "var(--neon-cyan)" }}>{stats.productCount}</div>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: "rgba(224,224,240,0.5)" }}>Products</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div style={{ border: "1px solid rgba(255,45,120,0.25)", background: "var(--dark-card)", padding: "1.2rem", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-tech)", fontSize: "2rem", color: "var(--neon-pink)" }}>{stats.userCount}</div>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: "rgba(224,224,240,0.5)" }}>Registered Users</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div style={{ border: "1px solid rgba(180,0,255,0.25)", background: "var(--dark-card)", padding: "1.2rem", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-tech)", fontSize: "2rem", color: "var(--neon-purple)" }}>{stats.messageCount}</div>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: "rgba(224,224,240,0.5)" }}>Messages</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div style={{ border: "1px solid rgba(57,255,20,0.25)", background: "var(--dark-card)", padding: "1.2rem", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-tech)", fontSize: "2rem", color: "var(--neon-green)" }}>{stats.pendingBlogCount}</div>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: "rgba(224,224,240,0.5)" }}>Pending Blogs</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div style={{ border: "1px solid rgba(0,245,255,0.25)", background: "var(--dark-card)", padding: "1.2rem", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-tech)", fontSize: "2rem", color: "var(--neon-cyan)" }}>{stats.pendingProductCount}</div>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: "rgba(224,224,240,0.5)" }}>Pending Listings</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div style={{ border: "1px solid rgba(255,153,0,0.25)", background: "var(--dark-card)", padding: "1.2rem", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-tech)", fontSize: "2rem", color: "var(--neon-orange)" }}>{stats.communityListingCount}</div>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: "rgba(224,224,240,0.5)" }}>Community Listings</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div style={{ border: "1px solid rgba(255,45,120,0.25)", background: "var(--dark-card)", padding: "1.2rem", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-tech)", fontSize: "2rem", color: "var(--neon-pink)" }}>{stats.adminCount}</div>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: "rgba(224,224,240,0.5)" }}>Admins</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div style={{ border: "1px solid rgba(0,245,255,0.25)", background: "var(--dark-card)", padding: "1.2rem", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-tech)", fontSize: "2rem", color: "var(--neon-cyan)" }}>{stats.orderCount}</div>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: "rgba(224,224,240,0.5)" }}>Orders</div>
            </div>
          </div>
        </div>

        {message && <div className="alert alert-success py-2">{message}</div>}
        {error && <div className="alert alert-danger py-2">{error}</div>}

        {/* TABS */}
        <ul className="nav modal-tabs mb-3">
          <li className="nav-item">
            <button className={`nav-link ${tab === "products" ? "active" : ""}`} onClick={() => setTab("products")}>Products</button>
          </li>
          <li className="nav-item">
            <button className={`nav-link ${tab === "users" ? "active" : ""}`} onClick={() => setTab("users")}>Users</button>
          </li>
          <li className="nav-item">
            <button className={`nav-link ${tab === "messages" ? "active" : ""}`} onClick={() => setTab("messages")}>Messages</button>
          </li>
          <li className="nav-item">
            <button className={`nav-link ${tab === "blogs" ? "active" : ""}`} onClick={() => setTab("blogs")}>Blogs</button>
          </li>
          <li className="nav-item">
            <button className={`nav-link ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>Orders</button>
          </li>
        </ul>

        {tab === "products" && (
          <>
            {/* ADD / EDIT FORM */}
            <form
              onSubmit={handleSubmit}
              style={{ border: "1px solid rgba(0,245,255,0.2)", background: "var(--dark-card)", padding: "1.5rem", marginBottom: "2rem" }}
            >
              <h5 style={{ fontFamily: "var(--font-tech)", fontSize: "0.9rem", color: "var(--neon-cyan)", marginBottom: "1rem", textTransform: "uppercase" }}>
                {editingId ? "Edit Product" : "Add New Product"}
              </h5>
              <div className="row g-2">
                <div className="col-md-6" style={inputStyle}>
                  <label className="form-label-neon">Name</label>
                  <input className="form-control form-control-neon" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="col-md-3" style={inputStyle}>
                  <label className="form-label-neon">Series</label>
                  <input className="form-control form-control-neon" value={form.series} onChange={(e) => setForm({ ...form, series: e.target.value })} />
                </div>
                <div className="col-md-3" style={inputStyle}>
                  <label className="form-label-neon">Price (USD)</label>
                  <input type="number" className="form-control form-control-neon" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                </div>
                <div className="col-md-4" style={inputStyle}>
                  <label className="form-label-neon">Edition</label>
                  <input className="form-control form-control-neon" value={form.edition} onChange={(e) => setForm({ ...form, edition: e.target.value })} />
                </div>
                <div className="col-md-4" style={inputStyle}>
                  <label className="form-label-neon">Condition</label>
                  <input className="form-control form-control-neon" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} />
                </div>
                <div className="col-md-4" style={inputStyle}>
                  <label className="form-label-neon">Badge</label>
                  <input className="form-control form-control-neon" placeholder="Grail / Ultra Rare / Exclusive / Chase" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} />
                </div>
                <div className="col-md-8" style={inputStyle}>
                  <label className="form-label-neon">Image URL</label>
                  <input className="form-control form-control-neon" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
                </div>
                <div className="col-md-4" style={inputStyle}>
                  <label className="form-label-neon">Stock</label>
                  <input type="number" className="form-control form-control-neon" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                </div>
                <div className="col-12" style={inputStyle}>
                  <label className="form-label-neon">Description</label>
                  <textarea className="form-control form-control-neon" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>

              <div className="d-flex gap-2 mt-2">
                <button type="submit" className="btn-primary-neon" style={{ clipPath: "none", borderRadius: 0 }}>
                  {editingId ? "Save Changes" : "Add Product"}
                </button>
                {editingId && (
                  <button type="button" className="btn-outline-neon" style={{ clipPath: "none", borderRadius: 0 }} onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {/* PRODUCT TABLE */}
            {loading ? (
              <p style={{ color: "rgba(224,224,240,0.6)" }}>Loading products…</p>
            ) : (
              <>
                <div className="d-flex gap-2 mb-2 flex-wrap">
                  <input
                    className="form-control form-control-neon"
                    style={{ maxWidth: 260 }}
                    placeholder="Search by name or series..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                  <select
                    className="form-control form-control-neon"
                    style={{ maxWidth: 180 }}
                    value={productSourceFilter}
                    onChange={(e) => setProductSourceFilter(e.target.value)}
                  >
                    <option value="all">All Sources</option>
                    <option value="official">Official Only</option>
                    <option value="community">Community Only</option>
                  </select>
                </div>
                <div style={{ overflowX: "auto", border: "1px solid rgba(0,245,255,0.2)" }}>
                <table className="table table-dark table-borderless align-middle mb-0" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid rgba(0,245,255,0.2)" }}>
                      <th>Name</th>
                      <th>Series</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 && (
                      <tr><td colSpan={7} style={{ textAlign: "center", padding: "1.5rem", color: "rgba(224,224,240,0.5)" }}>No products match.</td></tr>
                    )}
                    {filteredProducts.map((p) => (
                      <tr key={p._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <td>{p.name}</td>
                        <td>{p.series}</td>
                        <td>${p.price?.toLocaleString()}</td>
                        <td>{p.stock}</td>
                        <td>
                          {p.isOfficial ? (
                            <span style={{ color: "var(--neon-purple)" }}>Official</span>
                          ) : (
                            <span style={{ color: "var(--neon-cyan)" }}>{p.seller?.username || p.sellerName || "Community"}</span>
                          )}
                        </td>
                        <td>
                          <span
                            style={{
                              fontSize: "0.7rem",
                              textTransform: "uppercase",
                              letterSpacing: "1px",
                              color:
                                p.status === "approved" ? "var(--neon-green)" :
                                p.status === "pending" ? "var(--neon-yellow, #f5e642)" :
                                "rgba(224,224,240,0.5)",
                            }}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                          {!p.isOfficial && p.status === "pending" && (
                            <>
                              <button className="btn btn-sm btn-outline-success me-2" onClick={() => setProductStatus(p._id, "approved")}>Approve</button>
                              <button className="btn btn-sm btn-outline-danger me-2" onClick={() => handleDelete(p._id)}>Remove</button>
                            </>
                          )}
                          {!p.isOfficial && p.status === "approved" && (
                            <button className="btn btn-sm btn-outline-warning me-2" onClick={() => setProductStatus(p._id, "hidden")}>Hide</button>
                          )}
                          {!p.isOfficial && p.status === "hidden" && (
                            <button className="btn btn-sm btn-outline-success me-2" onClick={() => setProductStatus(p._id, "approved")}>Show</button>
                          )}
                          <button className="btn btn-sm btn-outline-info me-2" onClick={() => startEdit(p)}>Edit</button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p._id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </>
            )}
          </>
        )}

        {tab === "users" && (
          <>
            <input
              className="form-control form-control-neon mb-2"
              style={{ maxWidth: 300 }}
              placeholder="Search by username or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
            />
            <div style={{ overflowX: "auto", border: "1px solid rgba(255,45,120,0.2)" }}>
              <table className="table table-dark table-borderless align-middle mb-0" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,45,120,0.2)" }}>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: "center", padding: "1.5rem", color: "rgba(224,224,240,0.5)" }}>No users match.</td></tr>
                  )}
                  {filteredUsers.map((u) => (
                    <tr key={u._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>
                        <span style={{ color: u.role === "admin" ? "var(--neon-pink)" : "rgba(224,224,240,0.6)", textTransform: "uppercase", fontSize: "0.7rem", letterSpacing: "1px" }}>
                          {u.role}
                        </span>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        {u._id === user?.id ? (
                          <span style={{ color: "rgba(224,224,240,0.35)", fontSize: "0.7rem" }}>You</span>
                        ) : (
                          <>
                            {u.role === "admin" ? (
                              <button className="btn btn-sm btn-outline-warning me-2" onClick={() => setUserRole(u._id, "user")}>Demote</button>
                            ) : (
                              <button className="btn btn-sm btn-outline-success me-2" onClick={() => setUserRole(u._id, "admin")}>Promote</button>
                            )}
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleUserDelete(u._id)}>Delete</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "messages" && (
          <>
            <input
              className="form-control form-control-neon mb-2"
              style={{ maxWidth: 300 }}
              placeholder="Search by name, email, or subject..."
              value={messageSearch}
              onChange={(e) => setMessageSearch(e.target.value)}
            />
            <div style={{ overflowX: "auto", border: "1px solid rgba(180,0,255,0.2)" }}>
              <table className="table table-dark table-borderless align-middle mb-0" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(180,0,255,0.2)" }}>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Subject</th>
                    <th>Message</th>
                    <th>Received</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMessages.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: "center", padding: "1.5rem", color: "rgba(224,224,240,0.5)" }}>No messages match.</td></tr>
                  )}
                  {filteredMessages.map((m) => (
                    <tr key={m._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td>{m.name}</td>
                      <td>{m.email}</td>
                      <td>{m.subject}</td>
                      <td style={{ maxWidth: 320, whiteSpace: "normal" }}>{m.message}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{new Date(m.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "blogs" && (
          <>
            {/* OFFICIAL POST FORM */}
            <div style={{ marginBottom: "1.5rem" }}>
              {!showBlogForm ? (
                <button className="btn-primary-neon" style={{ clipPath: "none", borderRadius: 0 }} onClick={() => setShowBlogForm(true)}>
                  + Publish Team-Forge Post
                </button>
              ) : (
                <form
                  onSubmit={handleBlogSubmit}
                  style={{ border: "1px solid rgba(57,255,20,0.25)", background: "var(--dark-card)", padding: "1.5rem" }}
                >
                  <h5 style={{ fontFamily: "var(--font-tech)", fontSize: "0.9rem", color: "var(--neon-green)", marginBottom: "1rem", textTransform: "uppercase" }}>
                    {editingBlogId ? "Edit Team-Forge Post" : "New Team-Forge Post (auto-published)"}
                  </h5>
                  <div className="mb-3">
                    <label className="form-label-neon">Title</label>
                    <input
                      className="form-control form-control-neon w-100"
                      value={blogForm.title}
                      onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label-neon">Cover Image (JPG, JPEG, PNG or WebP, max 5MB)</label>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="form-control form-control-neon w-100"
                      onChange={handleBlogImageChange}
                    />
                    {editingBlogId && !blogImageFile && (
                      <div style={{ fontSize: "0.75rem", color: "rgba(224,224,240,0.5)", marginTop: "0.35rem" }}>
                        Leave empty to keep the current image.
                      </div>
                    )}
                    {blogImagePreview && (
                      <div style={{ marginTop: "0.75rem" }}>
                        <img
                          src={blogImagePreview}
                          alt="Cover preview"
                          style={{ maxWidth: "220px", maxHeight: "140px", objectFit: "cover", border: "1px solid rgba(57,255,20,0.3)" }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="mb-3">
                    <label className="form-label-neon">Content</label>
                    <textarea
                      className="form-control form-control-neon w-100"
                      rows={5}
                      style={{ resize: "none" }}
                      value={blogForm.content}
                      onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                    ></textarea>
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn-primary-neon" style={{ clipPath: "none", borderRadius: 0 }} disabled={blogSubmitting}>
                      {blogSubmitting ? (editingBlogId ? "Saving..." : "Publishing...") : (editingBlogId ? "Save Changes" : "Publish")}
                    </button>
                    <button
                      type="button"
                      className="btn-outline-neon"
                      style={{ clipPath: "none", borderRadius: 0 }}
                      onClick={resetBlogForm}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* BLOGS TABLE */}
            <input
              className="form-control form-control-neon mb-2"
              style={{ maxWidth: 300 }}
              placeholder="Search by title or author..."
              value={blogSearch}
              onChange={(e) => setBlogSearch(e.target.value)}
            />
            <div style={{ overflowX: "auto", border: "1px solid rgba(57,255,20,0.2)" }}>
              <table className="table table-dark table-borderless align-middle mb-0" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(57,255,20,0.2)" }}>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBlogs.length === 0 && (
                    <tr><td colSpan={4} style={{ textAlign: "center", padding: "1.5rem", color: "rgba(224,224,240,0.5)" }}>No blogs match.</td></tr>
                  )}
                  {filteredBlogs.map((b) => (
                    <tr key={b._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ maxWidth: 260, whiteSpace: "normal" }}>{b.title}</td>
                      <td>{b.authorName}{b.isOfficial && <span style={{ color: "var(--neon-purple)" }}> (Official)</span>}</td>
                      <td>
                        <span
                          style={{
                            fontSize: "0.7rem",
                            textTransform: "uppercase",
                            letterSpacing: "1px",
                            color:
                              b.status === "approved" ? "var(--neon-green)" :
                              b.status === "pending" ? "var(--neon-yellow, #f5e642)" :
                              "rgba(224,224,240,0.5)",
                          }}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button className="btn btn-sm btn-outline-info me-2" onClick={() => handleBlogEdit(b)}>Edit</button>
                        {b.status === "pending" && (
                          <>
                            <button className="btn btn-sm btn-outline-success me-2" onClick={() => setBlogStatus(b._id, "approved")}>Approve</button>
                            <button className="btn btn-sm btn-outline-danger me-2" onClick={() => handleBlogDelete(b._id)}>Remove</button>
                          </>
                        )}
                        {b.status === "approved" && (
                          <>
                            <button className="btn btn-sm btn-outline-warning me-2" onClick={() => setBlogStatus(b._id, "hidden")}>Hide</button>
                            <button className="btn btn-sm btn-outline-danger me-2" onClick={() => handleBlogDelete(b._id)}>Delete</button>
                          </>
                        )}
                        {b.status === "hidden" && (
                          <>
                            <button className="btn btn-sm btn-outline-success me-2" onClick={() => setBlogStatus(b._id, "approved")}>Show</button>
                            <button className="btn btn-sm btn-outline-danger me-2" onClick={() => handleBlogDelete(b._id)}>Delete</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "orders" && (
          <div style={{ overflowX: "auto", border: "1px solid rgba(0,245,255,0.2)" }}>
            <table className="table table-dark table-borderless align-middle mb-0" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(0,245,255,0.2)" }}>
                  <th>Order #</th>
                  <th>Buyer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Update</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: "center", padding: "1.5rem", color: "rgba(224,224,240,0.5)" }}>No orders yet.</td></tr>
                )}
                {orders.map((o) => (
                  <tr key={o._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <td style={{ color: "var(--neon-cyan)" }}>{o.orderNumber}</td>
                    <td>{o.buyer?.username || o.shipping?.firstName}<br /><small style={{ color: "rgba(224,224,240,0.4)" }}>{o.shipping?.email}</small></td>
                    <td>{o.items?.reduce((s, i) => s + i.qty, 0)} items</td>
                    <td>${o.total?.toLocaleString()}</td>
                    <td>{o.paymentMethod}</td>
                    <td>
                      <span
                        style={{
                          fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "1px",
                          color:
                            o.status === "delivered" ? "var(--neon-green)" :
                            o.status === "cancelled" ? "var(--neon-pink)" :
                            o.status === "pending" ? "var(--neon-yellow, #f5e642)" :
                            "var(--neon-cyan)",
                        }}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <select
                        value={o.status}
                        onChange={(e) => setOrderStatus(o._id, e.target.value)}
                        style={{ background: "var(--dark-card)", color: "#fff", border: "1px solid rgba(0,245,255,0.3)", fontSize: "0.75rem", padding: "0.25rem" }}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
