// Servidor de mentira para probar las cuentas y la organización compartida sin tocar Supabase.
// Guarda lo que la app pide (cuentas, organizaciones y llamadas) y responde como el de verdad.
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };

async function nubeFalsa(context, { cuentas = [], orgs = [], xs = {}, recs = {}, items = {}, correo = true, falla = {}, nifs = [] } = {}) {
  const N = { cuentas: {}, orgs: orgs.map((o, i) => ({ kind: "empresa", group_label: "Departamento", group_plural: "Departamentos", groups: ["Cocina", "Sala"], zones: ["Planta baja"], goal: 60, authors: "", duenos: [], ...o })), llamadas: [], nifs, correos: [], recs, items,
    xs: Object.fromEntries(Object.entries(xs).map(([c, data]) => [c, { data, ver: 1 }])) };
  const alta = (email, password, meta = {}, confirmada = true) => (N.cuentas[email] = { password, confirmada, user: { id: "u-" + email, aud: "authenticated", role: "authenticated", email, user_metadata: { ...meta }, app_metadata: {}, identities: [{ id: "i-" + email, provider: "email" }], created_at: new Date().toISOString() } });
  cuentas.forEach(c => alta(c.email, c.password, c.meta));
  const sesion = u => { const exp = Math.floor(Date.now() / 1000) + 3600; return { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: u.id, email: u.email, exp, aud: "authenticated", role: "authenticated" })}.firma`, token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: "r-" + u.email, user: u }; };
  const quien = req => { try { const t = (req.headers().authorization || "").split(" ")[1].split(".")[1]; return N.cuentas[JSON.parse(Buffer.from(t, "base64url")).email] || null; } catch (e) { return null; } };
  /** El enlace que llegaría por correo */
  N.enlace = (email, type = "signup") => { const c = N.cuentas[email]; c.confirmada = true; const s = sesion(c.user); return `/index.html#access_token=${s.access_token}&expires_at=${s.expires_at}&expires_in=3600&refresh_token=${s.refresh_token}&token_type=bearer&type=${type}`; };
  N.pedidas = fn => N.llamadas.filter(x => x.fn === fn).map(x => x.datos);

  const auth = (ruta, datos, req) => {
    if (ruta === "signup") {
      if (falla.signup) return [falla.signup.status || 400, falla.signup];
      if (N.cuentas[datos.email]) return [200, { ...N.cuentas[datos.email].user, identities: [], user_metadata: {} }];
      const c = alta(datos.email, datos.password, datos.data, !correo); if (correo) { N.correos.push({ a: datos.email, tipo: "signup" }); return [200, c.user]; } return [200, sesion(c.user)];
    }
    if (ruta === "token") {
      const c = datos.refresh_token ? N.cuentas[datos.refresh_token.slice(2)] : N.cuentas[datos.email];
      if (!c || (!datos.refresh_token && c.password !== datos.password)) return [400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" }];
      if (!c.confirmada) return [400, { code: 400, error_code: "email_not_confirmed", msg: "Email not confirmed" }];
      return [200, sesion(c.user)];
    }
    if (ruta === "user") {
      const c = quien(req); if (!c) return [401, { msg: "invalid JWT" }];
      if (req.method() === "PUT") { if (datos.password) c.password = datos.password; if (datos.data) for (const [k, v] of Object.entries(datos.data)) if (v === null) delete c.user.user_metadata[k]; else c.user.user_metadata[k] = v; }
      return [200, c.user];
    }
    if (ruta === "recover" || ruta === "resend") { N.correos.push({ a: datos.email, tipo: ruta === "recover" ? "recovery" : datos.type }); return [200, {}]; }
    return [200, {}];
  };
  const rpc = (fn, d, req) => {
    const c = quien(req);
    if (falla[fn]) return [falla[fn].status || 400, falla[fn]];
    if (fn === "ep_my_orgs") return [200, N.orgs.filter(o => c && o.duenos.includes(c.user.email)).map(o => ({ code: o.code, name: o.name }))];
    if (fn === "ep_create_org") {
      if (!c) return [401, { code: "42501", message: "Hace falta iniciar sesión" }];
      const a = d.p_alta || {};
      if (!a.nif || !a.tel || !a.nom || a.ok !== true) return [400, { code: "22023", message: "Faltan los datos de la empresa. Recarga la página para tener la última versión" }];
      if (N.nifs.includes(a.nif)) return [409, { code: "PT409", message: "Con estos datos ya se ha pedido un piloto. Entra con la cuenta que lo creó o escríbenos a ecopunto.work@gmail.com" }];
      N.nifs.push(a.nif);
      const o = { code: "K7P" + (3 + N.orgs.length) + "QX", name: d.p_name, kind: d.p_kind, group_label: d.p_group_label, group_plural: d.p_group_plural, groups: d.p_groups, zones: d.p_zones, goal: d.p_goal, authors: "", duenos: [c.user.email] };
      N.orgs.push(o); return [200, { ...o, duenos: undefined, is_admin: true, admin_code: "ADMIN234" }];
    }
    if (fn === "ep_org") { const o = N.orgs.find(x => x.code === String(d.p_code || "").toUpperCase()); if (!o) return [400, { code: "P0001", message: "No existe ninguna organización con ese código" }]; return [200, { ...o, duenos: undefined, is_admin: !!c && o.duenos.includes(c.user.email) }]; }
    if (fn === "ep_update_org") {
      const o = N.orgs.find(x => x.code === d.p_code); if (!o || !c || !o.duenos.includes(c.user.email)) return [403, { code: "42501", message: "Solo un responsable puede cambiar la configuración" }];
      Object.assign(o, { name: d.p_name, groups: d.p_groups, zones: d.p_zones, goal: d.p_goal }); return [200, { ...o, duenos: undefined, is_admin: true, admin_code: "ADMIN234" }];
    }
    if (fn === "ep_xs_get") return [200, N.xs[d.p_code] || null];
    if (fn === "ep_xs_put") { const a = N.xs[d.p_code], v = ((a || {}).ver || 0) + 1;
      // como el de verdad: si otro dispositivo los ha cambiado, no los pisa
      if (a && String(d.p_ver) !== String(a.ver)) return [400, { code: "40001", message: "Los ajustes han cambiado en otro dispositivo" }];
      N.xs[d.p_code] = { data: d.p_data, ver: v }; return [200, v]; }
    if (fn === "ep_access") { const o = N.orgs.find(x => x.code === String(d.p_code || "").toUpperCase()); if (!o) return [400, { code: "P0001", message: "No existe ninguna organización con ese código" }];
      const jefe = !!c && o.duenos.includes(c.user.email); return [200, { role: jefe ? "responsable" : c && !(o.piden || []).includes(c.user.email) ? "empleado" : null, account: !!c, pendiente: !!c && !jefe && (o.piden || []).includes(c.user.email), esperan: jefe ? (o.piden || []).length : null, plan: o.plan || null, plan_status: o.plan_status || null, plan_since: o.plan_since || null, plan_until: o.plan_until || null, ...(o.srv || {}), perms: o.perms || {} }]; }
    const gente = o => [...o.duenos.map(e => ({ user_id: e, email: e, role: "responsable", me: !!c && c.user.email === e })), ...(o.equipo || []).map(e => ({ user_id: e, email: e, role: "empleado" })), ...(o.piden || []).map(e => ({ user_id: e, email: e, role: "pendiente" }))];
    if (fn === "ep_members") return [200, gente(N.orgs.find(x => x.code === d.p_code))];
    if (fn === "ep_member_set") { const o = N.orgs.find(x => x.code === d.p_code); o.piden = (o.piden || []).filter(e => e !== d.p_user); o.equipo = (o.equipo || []).filter(e => e !== d.p_user); if (d.p_role !== "fuera") o.equipo.push(d.p_user); return [200, gente(o)]; }
    if (fn === "ep_inv_list") { const o = N.orgs.find(x => x.code === d.p_code); if (o && o.cerrado && (!c || (o.piden || []).includes(c.user.email))) return [403, { code: "42501", message: "En esta organización solo los responsables ven el inventario" }]; return [200, []]; }
    if (fn === "ep_plan_pide") { const o = N.orgs.find(x => x.code === d.p_code); if (o && o.srv) Object.assign(o.srv, { abierto: true, cierre: new Date(Date.now() + 15 * 864e5).toISOString() }); return [200, null]; }
    if (fn === "ep_admin_rotate") { const o = N.orgs.find(x => x.code === d.p_code); o.code = "NUEV2345"; return [200, { ...o, duenos: undefined, is_admin: true, admin_code: null }]; }
    if (fn === "ep_records") return [200, N.recs[d.p_code] || []];
    if (fn === "ep_add") {
      const L = N.recs[d.p_code] = N.recs[d.p_code] || [], id = "00000000-0000-4000-8000-" + String(L.length + 1).padStart(12, "0");
      L.unshift({ id, client_id: d.p_client_id, ts: d.p_ts, grp: d.p_grp, zona: d.p_zona, tipo: d.p_tipo, kg: d.p_kg, reuse: d.p_reuse, est: d.p_est }); return [200, id];
    }
    if (fn === "ep_items_list") return [200, Object.entries((N.items[d.p_code] || {})[d.p_kind] || {}).map(([id, data]) => ({ id, data, deleted: false }))];
    if (fn === "ep_items_put") { const K = N.items[d.p_code] = N.items[d.p_code] || {}, M = K[d.p_kind] = K[d.p_kind] || {}; d.p_items.forEach(it => { if (it.deleted) delete M[it.id]; else M[it.id] = it.data; }); return [200, d.p_items.length]; }
    if (/^ep_correo_(get|set|prueba)$/.test(fn)) { const o = N.orgs.find(x => x.code === d.p_code); if (!c || !(o.duenos.includes(c.user.email) || (o.direccion || []).includes(c.user.email))) return [403, { code: "42501", message: "Los correos son para quien es responsable o tiene papel de dirección" }];
      N.pref = N.pref || { avisos: true, semana: true, mes: true }; if (fn === "ep_correo_set") N.pref = { avisos: d.p_avisos, semana: d.p_semana, mes: d.p_mes }; return [200, fn === "ep_correo_prueba" ? null : { email: c.user.email, ...N.pref }]; }
    if (fn === "ep_inc_list") return [200, N.inc || []];
    if (fn === "ep_map_get") return [200, N.mapa ? { data: N.mapa, ver: 1 } : null];
    if (fn === "ep_correo_baja") return [200, d.p_token === N.baja];
    if (fn === "ep_role") return [200, { role: c && N.orgs.some(o => o.code === d.p_code && o.duenos.includes(c.user.email)) ? "responsable" : "equipo" }];
    if (fn === "ep_import") return [200, { nuevos: d.p_items.length, repetidos: 0, descartados: 0 }];
    if (fn === "ep_demo_request") return [200, null];
    return [200, []];
  };
  /** El mismo servidor para otro dispositivo (otro contexto del navegador) */
  N.en = ctx => ctx.route("https://*.supabase.co/**", async r => {
    const req = r.request(), u = new URL(req.url()); let datos = {}; try { datos = JSON.parse(req.postData() || "{}"); } catch (e) {}
    const m = u.pathname.match(/^\/(auth|rest)\/v1\/(?:rpc\/)?([\w-]+)/); if (!m) return r.fulfill({ status: 404, headers: CORS, body: "" });
    N.llamadas.push({ fn: m[2], datos, metodo: req.method() });
    const [status, json] = m[1] === "auth" ? auth(m[2], datos, req) : rpc(m[2], datos, req);
    await r.fulfill({ status, headers: CORS, contentType: "application/json", body: JSON.stringify(json === undefined ? null : json) });
  });
  await N.en(context); return N;
}
module.exports = { nubeFalsa };
