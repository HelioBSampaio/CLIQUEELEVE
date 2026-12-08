const $ = (s) => document.querySelector(s);
const money = (n) => Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const db = window.supabase.createClient(CLIQUELEVE_SUPABASE_URL, CLIQUELEVE_SUPABASE_ANON_KEY);
let products = [], filter = "Todos", editing = null, isAdmin = false;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const message = (prefix, error) => {
  console.error(prefix, error);
  alert(prefix + (error?.message || "Verifique sua conexão e tente novamente."));
};

function render() {
  const q = ($("#search").value || "").toLocaleLowerCase("pt-BR");
  const rows = products.filter(p => p.status === "published" && (filter === "Todos" || p.category === filter) && p.title.toLocaleLowerCase("pt-BR").includes(q));
  $("#products").innerHTML = rows.map(p =>
    '<article class="product-card">' +
    (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.title) + '" loading="lazy">' : '<div class="placeholder">C&L</div>') +
    '<div class="product-info"><span class="tag">' + esc(p.marketplace) + '</span><h3>' + esc(p.title) + '</h3><small>' + esc(p.category) + '</small><strong>' +
    (p.price ? money(p.price) : "Consulte a oferta") +
    '</strong><a class="buy" href="' + CLIQUELEVE_SUPABASE_URL + '/functions/v1/go?slug=' + encodeURIComponent(p.slug) + '" target="_blank" rel="sponsored nofollow noopener">Ver oferta no marketplace ↗</a></div></article>'
  ).join("") || '<p class="empty">Nenhuma oferta publicada nesta categoria.</p>';

  if (isAdmin) {
    $("#admin-products").innerHTML = products.map(p =>
      '<tr><td><b>' + esc(p.title) + '</b></td><td>' + esc(p.marketplace) + '</td><td>' +
      (p.price ? money(p.price) : "—") + '</td><td>' + esc(p.status) +
      '</td><td><button class="mini" data-edit="' + esc(p.id) + '">Editar</button> <button class="mini danger" data-delete="' + esc(p.id) + '">Excluir</button></td></tr>'
    ).join("") || '<tr><td colspan="5">Nenhum produto cadastrado.</td></tr>';
  }
}

async function loadPublic() {
  const { data, error } = await db.from("affiliate_products")
    .select("id,title,slug,category,marketplace,price,image_url,status,created_at")
    .eq("status", "published").order("created_at", { ascending: false });
  if (error) {
    console.error("Erro ao carregar vitrine:", error);
    $("#products").innerHTML = '<p class="empty">Não foi possível carregar as ofertas. Atualize a página.</p>';
    return;
  }
  products = data || [];
  render();
}

async function adminCheck() {
  const { data: { session }, error: sessionError } = await db.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) return false;
  const { data, error } = await db.rpc("is_current_user_admin");
  if (error) throw error;
  return data === true;
}

async function openAdmin() {
  let allowed;
  try { allowed = await adminCheck(); }
  catch (error) { message("Não foi possível validar a permissão administrativa: ", error); return; }
  if (!allowed) {
    alert("A conta está autenticada, mas não possui permissão administrativa ativa. Confirme o usuário no painel Supabase.");
    return;
  }
  isAdmin = true;
  $("#public-view").hidden = true;
  $("#admin-view").hidden = false;
  $("#admin-toggle").textContent = "Sair da administração";
  await loadAdmin();
}

async function loadAdmin() {
  const { data, error } = await db.from("affiliate_products").select("*").order("created_at", { ascending: false });
  if (error) { message("Falha ao carregar o catálogo administrativo: ", error); return; }
  products = data || [];
  render();
  $("#stat-products").textContent = products.filter(p => p.status === "published").length;
  const { count, error: clicksError } = await db.from("affiliate_clicks").select("id", { count: "exact", head: true });
  $("#stat-clicks").textContent = clicksError ? "—" : (count ?? 0);
  if (clicksError) console.warn("Não foi possível consultar cliques:", clicksError);
}

$("#search").addEventListener("input", render);
$("#filters").addEventListener("click", e => {
  if (!e.target.dataset.filter) return;
  filter = e.target.dataset.filter;
  document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === e.target));
  render();
});

$("#admin-toggle").addEventListener("click", async () => {
  if (isAdmin) {
    await db.auth.signOut();
    isAdmin = false;
    $("#admin-view").hidden = true;
    $("#public-view").hidden = false;
    $("#admin-toggle").textContent = "Área administrativa";
    await loadPublic();
    return;
  }
  const { data: { session }, error } = await db.auth.getSession();
  if (error) { message("Não foi possível verificar a sessão: ", error); return; }
  if (!session) { $("#auth-dialog").showModal(); return; }
  await openAdmin();
});

$("#login-form").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = "Entrando...";
  const { error } = await db.auth.signInWithPassword({
    email: form.elements.email.value.trim(),
    password: form.elements.password.value
  });
  submit.disabled = false;
  submit.textContent = "Entrar";
  if (error) { message("Falha no login: ", error); return; }
  $("#auth-dialog").close();
  await openAdmin();
});

$("#close-auth").addEventListener("click", () => $("#auth-dialog").close());
$("#add-product").addEventListener("click", () => openForm(null));

function openForm(id) {
  editing = id;
  const p = products.find(x => x.id === id) || {};
  const f = $("#product-form");
  f.reset();
  f.elements.name.value = p.title || "";
  f.elements.category.value = p.category || "Eletrônicos";
  f.elements.marketplace.value = p.marketplace || "Mercado Livre";
  f.elements.price.value = p.price ?? "";
  f.elements.image.value = p.image_url || "";
  f.elements.affiliateUrl.value = p.affiliate_url || "";
  $("#dialog-title").textContent = id ? "Editar produto" : "Cadastrar produto";
  $("#product-dialog").showModal();
}

$("#product-form").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.currentTarget;
  if (!f.reportValidity()) return;
  const name = f.elements.name.value.trim();
  const url = f.elements.affiliateUrl.value.trim();
  if (!/^https:\/\//i.test(url)) { alert("Informe o link HTTPS de afiliado."); return; }
  const old = products.find(p => p.id === editing);
  const row = {
    title: name,
    slug: old?.slug || slug(name) + "-" + Date.now().toString(36),
    category: f.elements.category.value,
    marketplace: f.elements.marketplace.value,
    price: Number(f.elements.price.value) || null,
    image_url: f.elements.image.value.trim() || null,
    affiliate_url: url,
    status: "published",
    updated_at: new Date().toISOString()
  };
  const result = editing
    ? await db.from("affiliate_products").update(row).eq("id", editing)
    : await db.from("affiliate_products").insert(row);
  if (result.error) { message("Erro ao salvar o produto: ", result.error); return; }
  $("#product-dialog").close();
  await loadAdmin();
});

$("#admin-products").addEventListener("click", async e => {
  const editId = e.target.dataset.edit;
  const deleteId = e.target.dataset.delete;
  if (editId) openForm(editId);
  if (deleteId && confirm("Excluir este produto?")) {
    const { error } = await db.from("affiliate_products").delete().eq("id", deleteId);
    if (error) message("Erro ao excluir o produto: ", error);
    else await loadAdmin();
  }
});

db.auth.onAuthStateChange((_event, session) => {
  if (!session && isAdmin) {
    isAdmin = false;
    $("#admin-view").hidden = true;
    $("#public-view").hidden = false;
    $("#admin-toggle").textContent = "Área administrativa";
  }
});

loadPublic();
