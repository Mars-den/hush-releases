"use strict";

const byId = id => document.getElementById(id);
const local = location.protocol === "file:";
const inks = { rose:"#a8434f", rust:"#b0532f", ochre:"#b98a2e", moss:"#5b6b3f", slate:"#3f5f7f", plum:"#5e4570" };
const count = text => Array.from(new Intl.Segmenter(undefined, {granularity:"grapheme"}).segment(text)).length;

// Match Gift.stationeryFields. Never use a field as markup, a URL, or a redirect target.
function unpack(fragment) {
  if (!/^#v1\.[A-Za-z0-9_-]{1,8000}$/.test(fragment)) throw Error();
  const raw = atob(fragment.slice(4).replaceAll("-", "+").replaceAll("_", "/"));
  const text = new TextDecoder("utf-8", {fatal:true}).decode(Uint8Array.from(raw, c => c.charCodeAt(0)));
  const gift = JSON.parse(text);
  const fields = ["drawing","from","ink","note","occasion","reveal","to"];
  const box = gift.reveal === "box";
  if (box) fields.push("bow","pattern");
  if (Object.keys(gift).length !== fields.length || fields.some(k => typeof gift[k] !== "string") ||
      !gift.from.trim() || count(gift.from)>40 || count(gift.to)>40 || count(gift.note)>280 ||
      !Object.hasOwn(inks, gift.ink) || !["none","birthday","thanks","holiday","justBecause"].includes(gift.occasion) ||
      !["macBook","fireflies","openSky","nightSky","spring","summer","autumn","winter","moon"].includes(gift.drawing) ||
      (!box && gift.reveal !== "envelope") ||
      (box && (!["confetti","stripes","gingham","dots","plain"].includes(gift.pattern) ||
               !["classic","flat","double","twine"].includes(gift.bow)))) throw Error();
  return gift;
}

// Keep the fragment intact. Only hand off the link on an explicit tap.
function offerShare(link) {
  const button = byId("share");
  const payload = { url: link };
  if (!link.startsWith("https://") || typeof navigator.share !== "function") return;
  if (navigator.canShare && !navigator.canShare(payload)) return;
  button.hidden = false;
  byId("copy").classList.remove("primary");
  button.onclick = async () => {
    try {
      await navigator.share(payload);
    } catch (error) {
      if (error.name === "AbortError") return;
      byId("status").textContent = "Copy the link instead and send it privately to your Mac.";
    }
  };
}

function render() {
  const fragment = location.hash || (local && document.body.dataset.sample);
  const download = byId("download");
  if (local && !document.body.dataset.release) document.querySelector(".wordmark").href = "Home.html";
  if (!fragment) return;
  let gift;
  try { gift = unpack(fragment); }
  catch {
    byId("title").textContent = "This link is incomplete";
    byId("description").textContent = "Open the full gift link from your message, or ask the sender to copy it again.";
    return;
  }
  const name = document.createElement("bdi");
  name.textContent = gift.from;
  byId("title").replaceChildren("A gift from ", name);
  byId("description").textContent = gift.note
    ? "There’s a personal note tucked inside. Open it in Hush when you have a quiet moment."
    : "A little time away, just for you. Open your card in Hush on your Mac.";
  byId("address").textContent = "For " + (gift.to || "you");
  byId("initial").textContent = [...new Intl.Segmenter().segment(gift.from)][0].segment.toLowerCase();
  document.documentElement.style.setProperty("--ink", inks[gift.ink]);
  byId("wax").src = "seals/" + gift.ink + ".png";
  const box = gift.reveal === "box";
  document.querySelector(".letter").hidden = box;
  document.querySelector(".box").hidden = !box;
  if (box) {
    const paper = document.querySelector(".box");
    const bow = document.querySelector(".bow");
    paper.dataset.pattern = gift.pattern;
    bow.dataset.style = gift.bow;
    if (gift.pattern !== "plain") paper.style.backgroundImage = "url(paper/" + gift.ink + ".png)";
    bow.style.backgroundImage = "url(bows/" + gift.ink + ".png)";
  }
  const open = byId("open");
  open.href = (local ? "hush://gift-preview" : "hush://gift") + fragment;
  byId("local").hidden = !local;
  byId("actions").hidden = false;
  // Use device hints only for the phone handoff. Narrow Mac windows still get the Mac actions.
  const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const available = document.body.dataset.release === "ready" || (local && document.body.dataset.release !== "waiting");
  const link = local ? open.href : location.origin + location.pathname + fragment;
  if (mobile) {
    byId("description").textContent = "Your gift opens in Hush on a Mac. Send the link to your Mac and open it there.";
    byId("open-line").hidden = true;
    byId("copy").classList.add("primary");
    byId("status").textContent = "Keep the link private. It contains your gift.";
    offerShare(link);
    if (!byId("share").hidden) {
      byId("description").textContent = "Open your gift in Hush on a Mac. Send the link over with AirDrop or Messages.";
    }
  } else if (available) {
    download.href = local ? "./Hush.zip" : "https://github.com/Mars-den/hush-releases/releases/latest/download/Hush.zip";
    if (local) download.download = "Hush.zip";
    download.hidden = false;
  } else {
    byId("waiting").hidden = false;
    byId("waiting").textContent = "You’ll need Hush on your Mac. Downloads are coming soon.";
    byId("already").hidden = true;
    open.classList.add("primary");
  }

  byId("download").onclick = () => {
    byId("install").hidden = false;
    byId("already").hidden = true;
    open.classList.add("primary");
    byId("download").classList.add("again");
  };
  byId("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(link);
      byId("manual").hidden = true;
      byId("copy").textContent = "Link copied";
      byId("status").textContent = mobile ? "Send the link to your Mac to open it." : "Choose Paste Gift Link in Hush.";
    } catch {
      const field = byId("manual");
      field.value = link;
      field.hidden = false;
      field.select();
      byId("status").textContent = "Copy the selected link to open it in Hush.";
    }
  };
}
window.addEventListener("hashchange", () => location.reload());
render();
