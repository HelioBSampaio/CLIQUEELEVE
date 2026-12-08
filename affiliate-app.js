const $ = (selector) => document.querySelector(selector);
const money = (value) => Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const db = window.supabase.createClient(CLIQUELEVE_SUPABASE_URL, CLIQUELEVE_SUPABASE_ANON_KEY);
const MARKETPLACES = {
  "Mercado Livre": ["mercadolivre.com.br", "mercadolivre.com"],
  "Shopee": ["shopee.com.br", "shopee.com"],
  "TikTok Shop": ["tiktok.com"],
  "SHEIN": ["shein.com", "shein.com.br"]
};
const COMMISSION_STATUSES = ["estimated", "pending", "approved", "paid", "cancelled", "reversed"];
let products = [];
let campaigns = [];
let filter = "Todos";
let editing = null;
let editingCampaign = null;
let isAdmin = false;
let authSubscription = null;

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const slug = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const showNotice = (text, type = "info") => {
  const node = $("#app-notice");
  node.textContent = text;
  node.dataset.type = type;
  node.hidden = !text;
};
const reportError = (prefix, error) => {
  console.error(prefix, error);
  showNotice(prefix + (error?.message || "Verifique sua conexão e tente novamente."), "error");
};
const isAllowedAffiliateUrl = (raw, marketplace) => {
  try {
    const url = new URL(raw);
    const roots = MARKETPLACES[marketplace] || [];
    return url.protocol === "https:" && roots.some(root =>
      url.hostname.toLowerCase() === root || url.hostname.toLowerCase().endsWith("." + root)
    );
  } catch {
    return false;
  }
};
const formatStatus = (status) => ({
  estimated: "Estimada", pending: "Pendente", approved: "Aprovada",
  paid: "Paga", cancelled: "Cancelada", reversed: "Estornada"
}[status] || status);

function renderCampaigns() {
  $("#campaigns-body").innerHTML = campaigns.map(campaign =>
    '<tr><td><b>' + esc(campaign.name) + '</b></td><td>' + esc(campaign.channel || "Geral") +
    '</td><td>' + (campaign.starts_at ? new Date(campaign.starts_at).toLocaleDateString("pt-BR") : "—") +
    ' – ' + (campaign.ends_at ? new Date(campaign.ends_at).toLocaleDateString("pt-BR") : "—") +
    '</td><td>' + esc(campaign.status) + '</td><td>' +
    '<button type="button" class="mini" data-campaign-edit="' + esc(campaign.id) + '">Editar</button> ' +
    '<button type="button" class="mini danger" data-campaign-delete="' + esc(campaign.id) + '">Excluir</button></td></tr>'
  ).join("") || '<tr><td colspan="5">Nenhuma campanha cadastrada.</td></tr>';
  const select = $("#product-form").elements.campaignId;
  const selected = select.value;
  select.innerHTML = '<option value="">Sem campanha</option>' + campaigns.map(campaign =>
    '<option value="' + esc(campaign.id) + '">' + esc(campaign.name) + ' (' + esc(campaign.status) + ')</option>'
  ).join("");
  if ([...select.options].some(option => option.value === selected)) select.value = selected;
}

function render() {
  const query = ($("#search").value || "").trim().toLocaleLowerCase("pt-BR");
  const visible = products.filter(product =>
    product.status === "published" &&
    (filter === "Todos" || product.category === filter) &&
    (product.title + " " + (product.description || "")).toLocaleLowerCase("pt-BR").includes(query)
  );
  $("#products").innerHTML = visible.map(product =>
    '<article class="product-card">' +
    (product.image_url
      ? '<img src="' + esc(product.image_url) + '" alt="' + esc(product.title) + '" loading="lazy" referrerpolicy="no-referrer">'
      : '<div class="placeholder" aria-hidden="true">C&L</div>') +
    '<div class="product-info"><span class="tag">' + esc(product.marketplace) + '</span>' +
    '<h3>' + esc(product.title) + '</h3><small>' + esc(product.category) + '</small><strong>' +
    (product.price !== null && product.price !== undefined ? money(product.price) : "Consulte a oferta") +
    '</strong><a class="buy" href="' + CLIQUELEVE_SUPABASE_URL + '/functions/v1/go?slug=' +
    encodeURIComponent(product.slug) + '" target="_blank" rel="sponsored nofollow noopener">Ver oferta no marketplace ↗</a></div></article>'
  ).join("") || '<p class="empty">Nenhuma oferta publicada nesta busca ou categoria.</p>';

  if (isAdmin) {
    $("#admin-products").innerHTML = products.map(product =>
      '<tr><td><b>' + esc(product.title) + '</b></td><td>' + esc(product.marketplace) +
      '</td><td>' + (product.price !== null && product.price !== undefined ? money(product.price) : "—") +
      '</td><td>' + esc(product.status) + '</td><td>' +
      '<button type="button" class="mini" data-edit="' + esc(product.id) + '">Editar</button> ' +
      '<button type="button" class="mini danger" data-delete="' + esc(product.id) + '">Excluir</button></td></tr>'
    ).join("") || '<tr><td colspan="5">Nenhum produto cadastrado.</td></tr>';
  }
}

async function loadPublic() {
  const { data, error } = await db.from("affiliate_products")
    .select("id,title,slug,description,category,marketplace,price,image_url,status,created_at")
    .eq("status", "published").order("created_at", { ascending: false });
  if (error) {
    reportError("Não foi possível carregar as ofertas: ", error);
    $("#products").innerHTML = '<p class="empty">Não foi possível carregar as ofertas. Tente novamente.</p>';
    return;
  }
  products = data || [];
  render();
}

async function adminCheck() {
  const { data: sessionData, error: sessionError } = await db.auth.getSession();
  if (sessionError) throw sessionError;
  if (!sessionData.session) return false;
  const { data, error } = await db.rpc("is_current_user_admin");
  if (error) throw error;
  return data === true;
}

async function openAdmin() {
  try {
    const allowed = await adminCheck();
    if (!allowed) {
      showNotice("Esta conta não possui permissão administrativa ativa.", "error");
      return false;
    }
    isAdmin = true;
    $("#public-view").hidden = true;
    $("#admin-view").hidden = false;
    $("#admin-toggle").textContent = "Sair da administração";
    await loadAdmin();
    return true;
  } catch (error) {
    reportError("Não foi possível validar o acesso administrativo: ", error);
    return false;
  }
}

async function loadAdmin() {
  const { data, error } = await db.from("affiliate_products").select("*").order("created_at", { ascending: false });
  if (error) {
    reportError("Falha ao carregar o catálogo administrativo: ", error);
    return;
  }
  products = data || [];
  render();
  $("#stat-products").textContent = products.filter(product => product.status === "published").length;

  const [clickResult, commissionResult, importResult, campaignResult] = await Promise.all([
    db.from("affiliate_clicks").select("id", { count: "exact", head: true }),
    db.from("affiliate_commissions").select("id,commission_value,status,marketplace,external_reference,created_at").order("created_at", { ascending: false }).limit(100),
    db.from("affiliate_commission_imports").select("id,file_name,imported_at,rows_received,rows_imported,status").order("imported_at", { ascending: false }).limit(10),
    db.from("affiliate_campaigns").select("*").order("created_at", { ascending: false })
  ]);
  $("#stat-clicks").textContent = clickResult.error ? "—" : (clickResult.count ?? 0);
  if (clickResult.error) console.warn("Não foi possível consultar cliques:", clickResult.error);
  if (commissionResult.error) {
    reportError("Falha ao consultar comissões: ", commissionResult.error);
    return;
  }
  const commissions = commissionResult.data || [];
  const total = commissions.reduce((sum, row) => sum + Number(row.commission_value || 0), 0);
  $("#stat-commissions").textContent = money(total);
  $("#commission-count").textContent = commissions.length + (commissions.length === 1 ? " registro recente" : " registros recentes");
  $("#commission-rows").innerHTML = commissions.map(row =>
    '<tr><td>' + esc(row.marketplace) + '</td><td>' + esc(row.external_reference) +
    '</td><td>' + money(row.commission_value) + '</td><td>' + esc(formatStatus(row.status)) +
    '</td><td>' + new Date(row.created_at).toLocaleDateString("pt-BR") + '</td></tr>'
  ).join("") || '<tr><td colspan="5">Nenhuma comissão importada.</td></tr>';
  if (importResult.error) {
    reportError("Falha ao consultar o histórico de importações: ", importResult.error);
    return;
  }
  if (campaignResult.error) {
    reportError("Falha ao consultar campanhas: ", campaignResult.error);
    return;
  }
  campaigns = campaignResult.data || [];
  renderCampaigns();
  $("#import-history").innerHTML = (importResult.data || []).map(row =>
    '<li><b>' + esc(row.file_name || "Arquivo sem nome") + '</b> — ' +
    esc(row.rows_imported) + "/" + esc(row.rows_received) + " registros importados · " +
    esc(row.status) + " · " + new Date(row.imported_at).toLocaleString("pt-BR") + '</li>'
  ).join("") || "<li>Nenhuma importação realizada.</li>";
}

function openForm(id) {
  editing = id;
  const product = products.find(item => item.id === id) || {};
  const form = $("#product-form");
  form.reset();
  form.elements.name.value = product.title || "";
  form.elements.category.value = product.category || "Eletrônicos";
  form.elements.marketplace.value = product.marketplace || "Mercado Livre";
  form.elements.price.value = product.price ?? "";
  form.elements.image.value = product.image_url || "";
  form.elements.affiliateUrl.value = product.affiliate_url || "";
  form.elements.campaignId.value = product.campaign_id || "";
  form.elements.status.value = product.status || "published";
  $("#dialog-title").textContent = id ? "Editar produto" : "Cadastrar produto";
  $("#product-dialog").showModal();
}

async function saveProduct(event) {
  event.preventDefault();
  if (!isAdmin) return showNotice("Entre como administrador para salvar produtos.", "error");
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const title = form.elements.name.value.trim();
  const marketplace = form.elements.marketplace.value;
  const affiliateUrl = form.elements.affiliateUrl.value.trim();
  const imageUrl = form.elements.image.value.trim();
  const priceInput = form.elements.price.value.trim();
  if (!title) return showNotice("Informe o nome do produto.", "error");
  if (!isAllowedAffiliateUrl(affiliateUrl, marketplace)) {
    return showNotice("O link precisa ser HTTPS e pertencer ao domínio oficial permitido do marketplace selecionado. Links encurtados não são aceitos.", "error");
  }
  if (imageUrl) {
    try {
      if (new URL(imageUrl).protocol !== "https:") throw new Error();
    } catch {
      return showNotice("A imagem precisa utilizar uma URL HTTPS válida.", "error");
    }
  }
  if (priceInput && (!Number.isFinite(Number(priceInput)) || Number(priceInput) < 0)) {
    return showNotice("Informe um preço válido, maior ou igual a zero.", "error");
  }
  const previous = products.find(item => item.id === editing);
  const product = {
    title,
    slug: previous?.slug || slug(title) + "-" + crypto.randomUUID().slice(0, 8),
    category: form.elements.category.value,
    marketplace,
    price: priceInput ? Number(priceInput) : null,
    image_url: imageUrl || null,
    affiliate_url: affiliateUrl,
    campaign_id: form.elements.campaignId.value || null,
    status: form.elements.status.value,
    updated_at: new Date().toISOString()
  };
  const button = $("#save-product");
  button.disabled = true;
  button.textContent = "Salvando...";
  try {
    const result = editing
      ? await db.from("affiliate_products").update(product).eq("id", editing).select("id").single()
      : await db.from("affiliate_products").insert(product).select("id").single();
    if (result.error) throw result.error;
    $("#product-dialog").close();
    showNotice(editing ? "Produto atualizado com sucesso." : "Produto cadastrado com sucesso.", "success");
    editing = null;
    await loadAdmin();
  } catch (error) {
    reportError("Erro ao salvar o produto: ", error);
  } finally {
    button.disabled = false;
    button.textContent = "Salvar produto";
  }
}

async function deleteProduct(id) {
  if (!isAdmin || !confirm("Excluir este produto? Se houver cliques ou comissões vinculados, ele será arquivado para preservar o histórico.")) return;
  try {
    const [clicks, commissions] = await Promise.all([
      db.from("affiliate_clicks").select("id", { count: "exact", head: true }).eq("product_id", id),
      db.from("affiliate_commissions").select("id", { count: "exact", head: true }).eq("product_id", id)
    ]);
    if (clicks.error) throw clicks.error;
    if (commissions.error) throw commissions.error;
    if ((clicks.count || 0) + (commissions.count || 0) > 0) {
      const { error } = await db.from("affiliate_products")
        .update({ status: "archived", updated_at: new Date().toISOString() }).eq("id", id).select("id").single();
      if (error) throw error;
      showNotice("Produto arquivado para preservar os registros de cliques e comissões.", "success");
    } else {
      const { data, error } = await db.from("affiliate_products").delete().eq("id", id).select("id").single();
      if (error) throw error;
      if (!data) throw new Error("O produto não foi encontrado ou não pôde ser excluído.");
      showNotice("Produto excluído com sucesso.", "success");
    }
    await loadAdmin();
  } catch (error) {
    reportError("Erro ao excluir o produto: ", error);
  }
}

function toLocalDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function openCampaignForm(id) {
  editingCampaign = id;
  const campaign = campaigns.find(item => item.id === id) || {};
  const form = $("#campaign-form");
  form.reset();
  form.elements.name.value = campaign.name || "";
  form.elements.channel.value = campaign.channel || "Geral";
  form.elements.source.value = campaign.source || "";
  form.elements.startsAt.value = toLocalDateTime(campaign.starts_at);
  form.elements.endsAt.value = toLocalDateTime(campaign.ends_at);
  form.elements.status.value = campaign.status || "draft";
  $("#campaign-dialog-title").textContent = id ? "Editar campanha" : "Nova campanha";
  $("#campaign-dialog").showModal();
}

async function saveCampaign(event) {
  event.preventDefault();
  if (!isAdmin) return showNotice("Entre como administrador para gerenciar campanhas.", "error");
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const startsAt = form.elements.startsAt.value ? new Date(form.elements.startsAt.value).toISOString() : null;
  const endsAt = form.elements.endsAt.value ? new Date(form.elements.endsAt.value).toISOString() : null;
  if (startsAt && endsAt && new Date(endsAt) < new Date(startsAt)) {
    return showNotice("A data final da campanha não pode ser anterior à data inicial.", "error");
  }
  const payload = {
    name: form.elements.name.value.trim(),
    channel: form.elements.channel.value,
    source: form.elements.source.value.trim() || null,
    starts_at: startsAt,
    ends_at: endsAt,
    status: form.elements.status.value,
    updated_at: new Date().toISOString()
  };
  const button = $("#save-campaign");
  button.disabled = true;
  button.textContent = "Salvando...";
  try {
    const result = editingCampaign
      ? await db.from("affiliate_campaigns").update(payload).eq("id", editingCampaign).select("id").single()
      : await db.from("affiliate_campaigns").insert(payload).select("id").single();
    if (result.error) throw result.error;
    $("#campaign-dialog").close();
    showNotice(editingCampaign ? "Campanha atualizada." : "Campanha criada.", "success");
    editingCampaign = null;
    await loadAdmin();
  } catch (error) {
    reportError("Não foi possível salvar a campanha: ", error);
  } finally {
    button.disabled = false;
    button.textContent = "Salvar campanha";
  }
}

async function deleteCampaign(id) {
  if (!isAdmin || !confirm("Excluir esta campanha? Os produtos vinculados permanecerão no catálogo, mas ficarão sem campanha.")) return;
  try {
    const { count: linkedCount, error: lookupError } = await db.from("affiliate_products")
      .select("id", { count: "exact", head: true }).eq("campaign_id", id);
    if (lookupError) throw lookupError;
    if ((linkedCount || 0) > 0) {
      const { error: detachError } = await db.from("affiliate_products")
        .update({ campaign_id: null, updated_at: new Date().toISOString() }).eq("campaign_id", id);
      if (detachError) throw detachError;
    }
    const { data, error } = await db.from("affiliate_campaigns").delete().eq("id", id).select("id").single();
    if (error) throw error;
    if (!data) throw new Error("Campanha não encontrada.");
    showNotice("Campanha excluída. Os produtos vinculados foram preservados.", "success");
    await loadAdmin();
  } catch (error) {
    reportError("Não foi possível excluir a campanha: ", error);
  }
}

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  const input = text.replace(/^\uFEFF/, "");
  const firstLine = input.split(/\r?\n/, 1)[0];
  const delimiter = firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";
  for (let i = 0; i < input.length; i++) {
    const char = input[i], next = input[i + 1];
    if (char === '"' && quoted && next === '"') { field += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === delimiter && !quoted) { row.push(field.trim()); field = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i++;
      row.push(field.trim()); field = "";
      if (row.some(value => value !== "")) rows.push(row);
      row = [];
    } else field += char;
  }
  if (quoted) throw new Error("O CSV possui aspas não fechadas.");
  row.push(field.trim());
  if (row.some(value => value !== "")) rows.push(row);
  if (rows.length < 2) throw new Error("O CSV não contém linhas de dados.");
  const headers = rows.shift().map(header => header.toLowerCase().trim());
  return rows.map((values, index) => {
    const item = {};
    headers.forEach((header, column) => item[header] = values[column] ?? "");
    item.__line = index + 2;
    return item;
  });
}

function parseAmount(raw) {
  const value = String(raw ?? "").trim().replace(/[R$\s]/g, "");
  if (!value) return null;
  const normalized = value.includes(",") ? value.replace(/\./g, "").replace(",", ".") : value;
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount >= 0 ? amount : NaN;
}
function normalizeMarketplace(value) {
  const key = String(value || "").trim().toLowerCase();
  return ({
    "mercado livre": "Mercado Livre", mercadolivre: "Mercado Livre",
    shopee: "Shopee", "tiktok shop": "TikTok Shop", tiktok: "TikTok Shop",
    shein: "SHEIN"
  })[key] || "";
}

async function importCommissions(file) {
  if (!isAdmin) throw new Error("Acesso administrativo necessário.");
  if (!file || !/\.csv$/i.test(file.name)) throw new Error("Selecione um arquivo CSV.");
  const parsed = parseCSV(await file.text());
  const productBySlug = new Map(products.map(product => [product.slug, product.id]));
  const validRows = parsed.map(row => {
    const marketplace = normalizeMarketplace(row.marketplace);
    const reference = String(row.external_reference || "").trim();
    const commission = parseAmount(row.commission_value);
    const sale = parseAmount(row.sale_value);
    const status = String(row.status || "pending").trim().toLowerCase();
    if (!marketplace) throw new Error("Linha " + row.__line + ": marketplace inválido.");
    if (!reference) throw new Error("Linha " + row.__line + ": external_reference é obrigatório.");
    if (commission === null || Number.isNaN(commission)) throw new Error("Linha " + row.__line + ": commission_value é obrigatório e deve ser um valor válido.");
    if (sale !== null && Number.isNaN(sale)) throw new Error("Linha " + row.__line + ": sale_value inválido.");
    if (!COMMISSION_STATUSES.includes(status)) throw new Error("Linha " + row.__line + ": status inválido.");
    const productId = row.product_slug ? productBySlug.get(row.product_slug.trim()) : null;
    if (row.product_slug && !productId) throw new Error("Linha " + row.__line + ": product_slug não encontrado no catálogo.");
    const parseDate = (value, field) => {
      if (!value) return null;
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) throw new Error("Linha " + row.__line + ": " + field + " inválida.");
      return date.toISOString();
    };
    return {
      marketplace, external_reference: reference, product_id: productId || null,
      sale_value: sale, commission_value: commission, currency: "BRL", status,
      converted_at: parseDate(row.converted_at, "converted_at"),
      paid_at: parseDate(row.paid_at, "paid_at")
    };
  });
  const marketplacesInFile = [...new Set(validRows.map(row => row.marketplace))];
  if (marketplacesInFile.length !== 1) {
    throw new Error("Importe um arquivo por marketplace. Separe o relatório por canal antes de continuar.");
  }
  const unique = new Set();
  for (const row of validRows) {
    const key = row.marketplace + "|" + row.external_reference;
    if (unique.has(key)) throw new Error("O arquivo contém referência duplicada: " + row.external_reference);
    unique.add(key);
  }
  const { data: importRecord, error: importError } = await db.from("affiliate_commission_imports")
    .insert({
      marketplace: validRows[0].marketplace,
      file_name: file.name, rows_received: validRows.length, rows_imported: 0, status: "processing"
    }).select("id").single();
  if (importError) throw importError;
  try {
    const payload = validRows.map(row => ({ ...row, import_id: importRecord.id }));
    const { data, error } = await db.from("affiliate_commissions")
      .upsert(payload, { onConflict: "marketplace,external_reference", ignoreDuplicates: true })
      .select("id");
    if (error) throw error;
    const inserted = data?.length || 0;
    const { error: updateError } = await db.from("affiliate_commission_imports")
      .update({ rows_imported: inserted, status: "completed" }).eq("id", importRecord.id);
    if (updateError) throw updateError;
    showNotice("Importação concluída: " + inserted + " novos registros; " +
      (validRows.length - inserted) + " duplicados ignorados.", "success");
  } catch (error) {
    await db.from("affiliate_commission_imports")
      .update({ status: "failed", notes: error.message }).eq("id", importRecord.id);
    throw error;
  }
  await loadAdmin();
}

async function exportCommissions() {
  if (!isAdmin) throw new Error("Acesso administrativo necessário.");
  const fields = ["marketplace","external_reference","product_id","sale_value","commission_value","currency","status","converted_at","paid_at","created_at"];
  const allRows = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await db.from("affiliate_commissions").select(fields.join(","))
      .order("created_at", { ascending: false }).range(offset, offset + 999);
    if (error) throw error;
    allRows.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  const quote = value => { let cell = String(value ?? ""); const first = cell.trimStart()[0]; if ("=+@-".includes(first) || cell.charCodeAt(0) < 32) cell = "'" + cell; return '"' + cell.replace(/"/g, '\"\"') + '"' ; };
  const csv = [fields.join(","), ...allRows.map(row => fields.map(field => quote(row[field])).join(","))].join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "comissoes-clique-e-leve-" + new Date().toISOString().slice(0, 10) + ".csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showNotice(allRows.length + " registros exportados.", "success");
}

function downloadCSVTemplate() {
  const content = "marketplace,external_reference,commission_value,status,sale_value,product_slug,converted_at,paid_at\n";
  const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "modelo-comissoes-clique-e-leve.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

$("#search").addEventListener("input", render);
$("#filters").addEventListener("click", event => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  filter = button.dataset.filter;
  document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
  render();
});

$("#admin-toggle").addEventListener("click", async () => {
  const button = $("#admin-toggle");
  button.disabled = true;
  try {
    if (isAdmin) {
      const { error } = await db.auth.signOut();
      if (error) throw error;
      isAdmin = false;
      $("#admin-view").hidden = true;
      $("#public-view").hidden = false;
      button.textContent = "Área administrativa";
      showNotice("Sessão encerrada.", "success");
      return;
    }
    const { data, error } = await db.auth.getSession();
    if (error) throw error;
    if (!data.session) $("#auth-dialog").showModal();
    else await openAdmin();
  } catch (error) {
    reportError("Não foi possível alterar a sessão: ", error);
  } finally {
    button.disabled = false;
  }
});

$("#login-form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = "Entrando...";
  try {
    const { error } = await db.auth.signInWithPassword({
      email: form.elements.email.value.trim(),
      password: form.elements.password.value
    });
    if (error) throw error;
    $("#auth-dialog").close();
    form.reset();
    await openAdmin();
  } catch (error) {
    reportError("Falha no login: ", error);
  } finally {
    submit.disabled = false;
    submit.textContent = "Entrar";
  }
});

$("#close-auth").addEventListener("click", () => $("#auth-dialog").close());
$("#add-product").addEventListener("click", () => openForm(null));
$("#add-campaign").addEventListener("click", () => openCampaignForm(null));
$("#campaign-form").addEventListener("submit", saveCampaign);
$("#close-campaign").addEventListener("click", () => $("#campaign-dialog").close());
$("#cancel-campaign").addEventListener("click", () => $("#campaign-dialog").close());
$("#campaigns-body").addEventListener("click", event => {
  const editButton = event.target.closest("[data-campaign-edit]");
  const deleteButton = event.target.closest("[data-campaign-delete]");
  if (editButton) openCampaignForm(editButton.dataset.campaignEdit);
  if (deleteButton) deleteCampaign(deleteButton.dataset.campaignDelete);
});
$("#product-form").addEventListener("submit", saveProduct);
$("#cancel-product").addEventListener("click", () => $("#product-dialog").close());
$("#close-product").addEventListener("click", () => $("#product-dialog").close());
$("#admin-products").addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) openForm(editButton.dataset.edit);
  if (deleteButton) deleteProduct(deleteButton.dataset.delete);
});
$("#download-commission-template").addEventListener("click", downloadCSVTemplate);
$("#export-commissions").addEventListener("click", async () => {
  const button = $("#export-commissions");
  button.disabled = true;
  try {
    await exportCommissions();
  } catch (error) {
    reportError("Não foi possível exportar as comissões: ", error);
  } finally {
    button.disabled = false;
  }
});
$("#import-commissions").addEventListener("click", async () => {
  const input = $("#commission-file");
  if (!input.files?.[0]) return showNotice("Selecione o arquivo CSV de comissões.", "error");
  const button = $("#import-commissions");
  button.disabled = true;
  button.textContent = "Importando...";
  try {
    await importCommissions(input.files[0]);
    input.value = "";
  } catch (error) {
    reportError("Falha na importação de comissões: ", error);
  } finally {
    button.disabled = false;
    button.textContent = "Importar CSV";
  }
});

authSubscription = db.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT" || !session) {
    if (isAdmin) {
      isAdmin = false;
      $("#admin-view").hidden = true;
      $("#public-view").hidden = false;
      $("#admin-toggle").textContent = "Área administrativa";
      setTimeout(() => loadPublic(), 0);
    }
  }
}).data.subscription;

$("#current-year").textContent = String(new Date().getFullYear());
loadPublic();
