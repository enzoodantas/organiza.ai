// Local only. Creates synthetic fixtures, checks RPC races and browser persistence,
// then removes every fixture. Never use personal accounts for reward tests.
import assert from "node:assert/strict";
import { loadEnvFile } from "node:process";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "@playwright/test";

loadEnvFile("supabase/.env.local");
const url = process.env.SUPABASE_LOCAL_URL;
const key = process.env.SUPABASE_LOCAL_PUBLISHABLE_KEY;
const secret = process.env.SUPABASE_LOCAL_SECRET_KEY;
assert(url?.startsWith("http://127.0.0.1:") && key && secret, "Local credentials required");
const admin = createClient(url, secret, { auth: { persistSession: false } });
const member = createClient(url, key, { auth: { persistSession: false } });
const email = `wardrobe-${crypto.randomUUID()}@example.invalid`;
const password = `Local-${crypto.randomUUID()}!`;
let uid, rid, browser;
async function checked(promise) {
  const result = await promise;
  assert(!result.error, result.error?.code ?? "Request failed");
  return result.data;
}
try {
  const created = await checked(admin.auth.admin.createUser({ email, password, email_confirm: true }));
  uid = created.user.id;
  await checked(member.auth.signInWithPassword({ email, password }));
  await checked(member.rpc("create_profile", { profile_name: "Teste Guarda-roupa", chosen_mascot: "cat" }));
  rid = await checked(member.rpc("create_relationship", { relationship_name: "Guarda-roupa Sintético" }));
  await checked(member.from("monthly_plan_items").insert({ relationship_id: rid, owner_id: uid, kind: "expense", label: "Estimativa sintética", amount_cents: 100 }));

  const catalog = await checked(member.from("mascot_items").select("id,price"));
  const prices = new Map(catalog.map(item => [item.id, item.price]));
  assert.equal(new Set(prices.values()).size, catalog.length, "Each piece has its own price");
  assert(prices.get("dress_rapunzel") > prices.get("braid_rapunzel"));
  assert(prices.get("braid_rapunzel") > prices.get("sweater_sage"));

  const reviews = await Promise.all(Array.from({ length: 8 }, () => checked(member.rpc("complete_mascot_review"))));
  assert.equal(reviews.filter(Boolean).length, 1, "Concurrent review rewards exactly once");
  const reviewWallet = await checked(member.from("mascot_wallets").select("coins,xp").eq("user_id", uid).single());
  assert.deepEqual(reviewWallet, { coins: 0, xp: 20 }, "Weekly review awards XP only");
  const account = await checked(member.rpc("create_financial_account", {
    target_relationship: rid, account_name: "Conta sintética de aportes", account_scope: "individual",
    opening_cents: 100000, opening_on: new Date().toISOString().slice(0, 10), request_key: crypto.randomUUID(),
  }));
  const campaign = await checked(member.rpc("ensure_number_campaign", { target_relationship: rid }));
  const deposit = { target_relationship: rid, target_campaign: campaign, source_id: account, selected_slot: 1, request_key: crypto.randomUUID() };
  const retryIds = await Promise.all(Array.from({ length: 8 }, () => checked(member.rpc("reserve_number", deposit))));
  assert.equal(new Set(retryIds).size, 1, "Concurrent deposit retries persist one contribution");
  let depositedWallet = await checked(member.from("mascot_wallets").select("coins").eq("user_id", uid).single());
  assert.equal(depositedWallet.coins, 1, "Concurrent deposit retries award exactly one coin");
  await checked(member.rpc("reverse_number", { contribution_id: retryIds[0] }));
  await checked(member.rpc("reserve_number", { ...deposit, request_key: crypto.randomUUID() }));
  depositedWallet = await checked(member.from("mascot_wallets").select("coins").eq("user_id", uid).single());
  assert.equal(depositedWallet.coins, 1, "Reverse/recreate does not farm coins");
  await Promise.all([2, 3, 4, 200].map(selected_slot => checked(member.rpc("reserve_number", { ...deposit, selected_slot, request_key: crypto.randomUUID() }))));
  depositedWallet = await checked(member.from("mascot_wallets").select("coins").eq("user_id", uid).single());
  assert.equal(depositedWallet.coins, 5, "Five distinct numbers award five coins regardless of amount");
  const buys = await Promise.all(Array.from({ length: 8 }, () => checked(member.rpc("buy_mascot_item", { target_item: "sweater_sage" }))));
  assert.equal(buys.filter(Boolean).length, 1, "Concurrent retries charge exactly once");
  let wallet = await checked(member.from("mascot_wallets").select("coins,xp").eq("user_id", uid).single());
  assert.deepEqual(wallet, { coins: 0, xp: 20 });
  const competingItems = ["sweater_rose", "sun_hat"];
  const competingBalance = Math.max(...competingItems.map(id => prices.get(id)));
  await checked(admin.from("mascot_wallets").update({ coins: competingBalance }).eq("user_id", uid));
  const race = await Promise.all(competingItems.map(target_item => member.rpc("buy_mascot_item", { target_item })));
  assert.equal(race.filter(result => !result.error).length, 1, "Balance cannot be overspent");
  assert.equal(race.filter(result => result.error?.code === "23514").length, 1);

  browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || "/usr/bin/google-chrome" });
  const page = await browser.newPage({ viewport: { width: 320, height: 740 } });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("http://127.0.0.1:3000/entrar");
  await page.getByLabel("E-mail", { exact: true }).fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL("**/conta");
  if (await page.getByRole("button", { name: "Entendi", exact: true }).count()) await page.getByRole("button", { name: "Entendi", exact: true }).click();
  await page.goto("http://127.0.0.1:3000/mascotes");
  await page.getByRole("link", { name: "Abrir guarda-roupa", exact: true }).waitFor();
  assert.equal(await page.getByRole("button", { name: /Experimentar/ }).count(), 0);
  for (const species of ["rabbit", "alligator", "macaw", "fox", "dog", "fox"]) {
    await page.getByLabel("Seu mascote", { exact: true }).selectOption(species);
    await page.getByRole("status").filter({ hasText: "Mascote atualizado" }).waitFor();
    await page.reload();
    assert.equal(await page.getByLabel("Seu mascote", { exact: true }).inputValue(), species);
  }
  await page.getByRole("link", { name: "Abrir guarda-roupa", exact: true }).click();
  await page.waitForURL("**/mascotes/guarda-roupa");
  await page.getByRole("heading", { name: "Meu guarda-roupa", exact: true }).waitFor();
  assert.equal(await page.locator('.mobile-nav a[href="/mascotes"]').getAttribute("aria-current"), "page");
  await page.getByRole("button", { name: "Experimentar Suéter jardim", exact: true }).click();
  await page.getByRole("button", { name: "Vestir Suéter jardim", exact: true }).click();
  await page.getByRole("status").filter({ hasText: "roupa nova" }).waitFor();
  await page.getByRole("button", { name: "Guardar Suéter jardim", exact: true }).waitFor();
  await page.getByRole("button", { name: "Experimentar Vestido da Bela", exact: true }).click();
  assert.equal(await page.getByRole("button", { name: "Comprar Vestido da Bela", exact: true }).isDisabled(), true);
  const beforePurchase = await checked(member.from("mascot_inventory").select("item_id").eq("user_id", uid).eq("equipped", true));
  assert(beforePurchase.some(row => row.item_id === "sweater_sage"), "Preview does not replace equipped clothes");
  await page.getByRole("button", { name: "Voltar ao meu visual", exact: true }).click();
  const costumeBudget = prices.get("dress_belle") + prices.get("suit_wolverine") + prices.get("mickey_classic");
  await checked(admin.from("mascot_wallets").update({ coins: costumeBudget }).eq("user_id", uid));
  await page.reload();
  assert.equal(await page.locator(".shop-topline .lelecoin-balance strong").innerText(), String(costumeBudget));
  for (const name of ["Vestido da Bela", "Traje do Wolverine", "Roupa do Mickey"]) {
    await page.getByRole("button", { name: `Experimentar ${name}`, exact: true }).click();
    await page.getByRole("button", { name: `Comprar ${name}`, exact: true }).click();
    if (name === "Vestido da Bela") {
      await page.getByRole("button", { name: "Cancelar", exact: true }).click();
      assert.equal((await checked(member.from("mascot_wallets").select("coins").eq("user_id", uid).single())).coins, costumeBudget);
      await page.getByRole("button", { name: `Comprar ${name}`, exact: true }).click();
    }
    await page.getByRole("button", { name: `Confirmar compra ${name}`, exact: true }).click();
    await page.getByRole("status").filter({ hasText: "agora é sua" }).waitFor();
    await page.getByRole("button", { name: `Vestir ${name}`, exact: true }).click();
    await page.getByRole("status").filter({ hasText: "roupa nova" }).waitFor();
    await page.getByRole("button", { name: `Guardar ${name}`, exact: true }).waitFor();
    const wearing = await checked(member.from("mascot_inventory").select("item_id").eq("user_id", uid).eq("equipped", true));
    assert.equal(wearing.filter(item => ["dress_belle", "suit_wolverine", "mickey_classic"].includes(item.item_id)).length, 1);
    if (!(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))) {
      console.log("Overflow debug", await page.evaluate(() => [...document.querySelectorAll("body *")].filter(el => { const r=el.getBoundingClientRect(); return r.right>innerWidth+1 && r.width>0; }).slice(0,16).map(el => ({ tag:el.tagName, cls:el.className?.baseVal ?? el.className, width:Math.round(el.getBoundingClientRect().width), text:el.textContent?.slice(0,45) }))));
      await page.screenshot({ path: "/tmp/nf-shop-overflow.png", fullPage: true });
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
  await page.getByRole("radio", { name: "Roupinhas", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.getByRole("radio", { name: "Chapéus e cabelos", exact: true }).isChecked(), true);
  assert.equal(await page.getByRole("button", { name: "Experimentar Vestido da Bela", exact: true }).count(), 0);
  await page.getByRole("button", { name: "Só minhas peças", exact: true }).click();
  const hasHat = (await checked(member.from("mascot_inventory").select("item_id").eq("user_id", uid))).some(item => item.item_id === "sun_hat");
  assert.equal(await page.locator(".shop-piece").count(), hasHat ? 1 : 0);
  await page.getByRole("button", { name: "Só minhas peças", exact: true }).click();
  await page.getByRole("radio", { name: "Chapéus e cabelos", exact: true }).focus();
  await page.keyboard.press("ArrowLeft");
  await page.getByRole("button", { name: "Experimentar Roupa do Mickey", exact: true }).click();
  await page.getByRole("button", { name: "Guardar Roupa do Mickey", exact: true }).click();
  await page.getByRole("status").filter({ hasText: "Peça guardada" }).waitFor();
  await page.getByRole("button", { name: "Experimentar Roupa do Mickey", exact: true }).click();
  await page.getByRole("button", { name: "Vestir Roupa do Mickey", exact: true }).click();
  await page.getByRole("status").filter({ hasText: "roupa nova" }).waitFor();
  await page.reload();
  await page.getByRole("button", { name: "Experimentar Roupa do Mickey", exact: true }).click();
  await page.getByRole("button", { name: "Guardar Roupa do Mickey", exact: true }).waitFor();
  const rapunzelBudget = prices.get("dress_rapunzel") + prices.get("braid_rapunzel");
  await checked(admin.from("mascot_wallets").update({ coins: rapunzelBudget }).eq("user_id", uid));
  await page.reload();
  for (const [category, piece] of [["Roupinhas", "Vestido da Rapunzel"], ["Chapéus e cabelos", "Trança da Rapunzel"]]) {
    await page.getByText(category, { exact: true }).click();
    await page.getByRole("button", { name: `Experimentar ${piece}`, exact: true }).click();
    await page.getByRole("button", { name: `Comprar ${piece}`, exact: true }).click();
    await page.getByRole("button", { name: `Confirmar compra ${piece}`, exact: true }).click();
    await page.getByRole("button", { name: `Vestir ${piece}`, exact: true }).click();
    await page.getByRole("button", { name: `Guardar ${piece}`, exact: true }).waitFor();
  }
  await page.reload();
  const preview = page.locator(".shop-stage");
  await preview.locator('[data-outfit="dress_rapunzel"]').waitFor();
  await preview.locator('[data-headwear="braid_rapunzel"]').waitFor();
  await page.getByText("Chapéus e cabelos", { exact: true }).click();
  await page.getByRole("button", { name: "Experimentar Chapéu de passeio", exact: true }).click();
  await preview.locator('[data-headwear="sun_hat"]').waitFor();
  assert.equal(await preview.locator('[data-headwear="braid_rapunzel"]').count(), 0);
  await preview.locator('[data-outfit="dress_rapunzel"]').waitFor();
  await page.getByRole("button", { name: "Voltar ao meu visual", exact: true }).click();
  await preview.locator('[data-headwear="braid_rapunzel"]').waitFor();
  await checked(admin.from("mascot_wallets").update({ coins: prices.get("mickey_ears") }).eq("user_id", uid));
  await page.reload();
  await page.getByText("Chapéus e cabelos", { exact: true }).click();
  await page.getByRole("button", { name: "Experimentar Orelhinhas do Mickey", exact: true }).click();
  await page.getByRole("button", { name: "Comprar Orelhinhas do Mickey", exact: true }).click();
  await page.getByRole("button", { name: "Confirmar compra Orelhinhas do Mickey", exact: true }).click();
  await page.getByRole("button", { name: "Vestir Orelhinhas do Mickey", exact: true }).click();
  await page.getByRole("button", { name: "Guardar Orelhinhas do Mickey", exact: true }).waitFor();
  await page.reload();
  await preview.locator('[data-headwear="mickey_ears"]').waitFor();
  await preview.locator('[data-outfit="dress_rapunzel"]').waitFor();
  assert.equal(await preview.locator('[data-headwear="braid_rapunzel"]').count(), 0);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.evaluate(async () => { document.activeElement?.blur(); window.scrollTo(0, 0); await document.fonts.ready; await new Promise(requestAnimationFrame); });
    await page.screenshot({ path: `/tmp/nf-wardrobe-shop-${width}.png`, fullPage: true, animations: "disabled" });
  }
  await page.getByRole("link", { name: "Meus mascotes", exact: false }).click();
  assert.equal(await page.getByLabel("Seu mascote", { exact: true }).inputValue(), "fox");
  await page.goto("http://127.0.0.1:3000/");
  await page.getByRole("img", { name: "Mascote raposinha de Teste Guarda-roupa", exact: true }).waitFor();
  assert.deepEqual(errors, []);
  wallet = await checked(member.from("mascot_wallets").select("coins,xp").eq("user_id", uid).single());
  assert.deepEqual(wallet, { coins: 0, xp: 20 });
  console.log("PASS: independent wardrobe route, lelecoin display, six species, free preview, confirmation/cancel, three costumes, owned/category filters, keyboard, equip/store/reload/dashboard and mobile/desktop; canonical coins and concurrent purchases preserved.");
} finally {
  await browser?.close();
  if (uid) {
    for (const table of ["mascot_inventory", "mascot_reviews", "mascot_wallets"]) await checked(admin.from(table).delete().eq("user_id", uid));
    if (rid) {
      for (const table of ["contributions", "reward_events", "campaigns", "account_opening_balances", "accounts"]) await checked(admin.from(table).delete().eq("relationship_id", rid));
      await checked(admin.from("monthly_plan_items").delete().eq("relationship_id", rid));
      await checked(admin.from("relationship_members").delete().eq("relationship_id", rid));
      await checked(admin.from("audit_events").delete().eq("relationship_id", rid));
      await checked(admin.from("relationships").delete().eq("id", rid));
    }
    await checked(admin.from("profiles").delete().eq("id", uid));
    await checked(admin.auth.admin.deleteUser(uid));
  }
}
