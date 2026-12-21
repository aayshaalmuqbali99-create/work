/**
 * The 3D viewer for the offline HTML copy: the same component the site uses, bundled on its own
 * (React + three.js) so the models turn, explode and animate without the server.
 *
 * Pages mark each viewer with <div data-viewer3d='{"model":…,"deviceName":…}'>. The texture
 * photos sit in it as hidden <img data-v3d-src="/devices/x.jpg">, whose src is the copy's own
 * file, so three.js loads them from inside the copy.
 */
import { createRoot, type Root } from "react-dom/client";
import { NextIntlClientProvider } from "next-intl";
import * as THREE from "three";
import { InteractiveEquipmentViewer } from "@/components/viewer3d/equipment-viewer";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

const urls = new Map<string, string>();
THREE.DefaultLoadingManager.setURLModifier((u) => urls.get(u) ?? u);

let roots: Root[] = [];

function mount(doc: ParentNode = document) {
  doc.querySelectorAll<HTMLElement>("[data-viewer3d]").forEach((el) => {
    if (el.dataset.v3dMounted) return;
    let props;
    try {
      props = JSON.parse(el.dataset.viewer3d || "");
    } catch {
      return;
    }
    el.querySelectorAll<HTMLImageElement>("img[data-v3d-src]").forEach((img) => urls.set(img.dataset.v3dSrc!, img.src));
    if (props.fallbackImage?.src) props.fallbackImage.src = urls.get(props.fallbackImage.src) ?? props.fallbackImage.src;
    el.dataset.v3dMounted = "1";
    const locale = document.documentElement.lang === "en" ? "en" : "ar";
    const messages = { Viewer: (locale === "en" ? en : ar).Viewer };
    el.replaceChildren();
    const root = createRoot(el);
    root.render(
      <NextIntlClientProvider locale={locale} messages={messages} timeZone="Asia/Muscat">
        <InteractiveEquipmentViewer {...props} />
      </NextIntlClientProvider>,
    );
    roots.push(root);
  });
}

function unmount() {
  roots.forEach((r) => r.unmount());
  roots = [];
}

(window as unknown as { __v3d: unknown }).__v3d = { mount, unmount };
