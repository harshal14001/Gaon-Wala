import { useEffect, useRef, useState } from "react";
import "./CustomerSupportButton.css";

const CustomerSupportButton = () => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [open]);

  return (
    <aside className="support-launcher" aria-label="Customer support">
      {open && (
        <section className="support-panel" id="customer-support-panel" aria-label="Customer Support">
          <div className="support-panel-header">
            <strong>💬 Customer Support</strong>
            <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close customer support">×</button>
          </div>
          <p>Human chat is coming soon. You’ll be able to ask about stock, orders and delivery here.</p>
        </section>
      )}
      <button
        ref={triggerRef}
        className="support-trigger"
        type="button"
        aria-expanded={open}
        aria-controls={open ? "customer-support-panel" : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        💬 Customer Support
      </button>
    </aside>
  );
};

export default CustomerSupportButton;
