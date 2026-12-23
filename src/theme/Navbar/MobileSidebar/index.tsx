import React, { type ReactNode, useEffect } from "react";
import {
  useLockBodyScroll,
  useNavbarMobileSidebar,
} from "@docusaurus/theme-common/internal";
import NavbarMobileSidebarLayout from "@theme/Navbar/MobileSidebar/Layout";
import NavbarMobileSidebarHeader from "@theme/Navbar/MobileSidebar/Header";
import NavbarMobileSidebarPrimaryMenu from "@theme/Navbar/MobileSidebar/PrimaryMenu";
import NavbarMobileSidebarSecondaryMenu from "@theme/Navbar/MobileSidebar/SecondaryMenu";

const SIDEBAR_SELECTOR = ".navbar-sidebar";
// De backdrop sluit het menu bij een klik en moet dus bruikbaar blijven.
const BACKDROP_SELECTOR = ".navbar-sidebar__backdrop";
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Houdt de focus in het open mobiele menu: alles buiten het menu krijgt
 * `inert`, zodat toetsenbord en schermlezer er niet bij kunnen. Bij openen
 * gaat de focus naar het eerste element in het menu, bij sluiten terug naar
 * waar hij vandaan kwam (de menuknop).
 */
function useInertOutsideSidebar(active: boolean): void {
  useEffect(() => {
    if (!active) {
      return undefined;
    }
    const sidebar = document.querySelector<HTMLElement>(SIDEBAR_SELECTOR);
    if (!sidebar) {
      return undefined;
    }

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const madeInert: HTMLElement[] = [];
    for (
      let node: HTMLElement | null = sidebar;
      node && node !== document.body;
      node = node.parentElement
    ) {
      for (const sibling of Array.from(node.parentElement?.children ?? [])) {
        if (
          sibling === node ||
          !(sibling instanceof HTMLElement) ||
          sibling.inert ||
          sibling.matches(BACKDROP_SELECTOR)
        ) {
          continue;
        }
        sibling.inert = true;
        madeInert.push(sibling);
      }
    }

    const focusable = () =>
      Array.from(
        sidebar.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.getClientRects().length > 0);
    focusable()[0]?.focus();

    // Tab na het laatste element gaat terug naar het eerste (en Shift+Tab
    // andersom), zoals de focus trap deed.
    const wrapTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") {
        return;
      }
      const elements = focusable();
      if (elements.length === 0) {
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !sidebar.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (active === last || !sidebar.contains(active))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", wrapTab);

    return () => {
      document.removeEventListener("keydown", wrapTab);
      for (const element of madeInert) {
        element.inert = false;
      }
      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [active]);
}

export default function NavbarMobileSidebar(): ReactNode {
  const mobileSidebar = useNavbarMobileSidebar();
  useLockBodyScroll(mobileSidebar.shown);
  useInertOutsideSidebar(mobileSidebar.shouldRender && mobileSidebar.shown);

  if (!mobileSidebar.shouldRender) {
    return null;
  }

  return (
    mobileSidebar.shown && (
      <NavbarMobileSidebarLayout
        aria-role="navigation"
        header={<NavbarMobileSidebarHeader />}
        primaryMenu={<NavbarMobileSidebarPrimaryMenu />}
        secondaryMenu={<NavbarMobileSidebarSecondaryMenu />}
      />
    )
  );
}
