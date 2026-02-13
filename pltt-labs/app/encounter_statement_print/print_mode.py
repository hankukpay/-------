from __future__ import annotations

import streamlit as st


def _components_html():
    try:
        import streamlit.components.v2 as components  # type: ignore[attr-defined]

        if hasattr(components, 'html'):
            return components.html  # type: ignore[no-any-return]
    except Exception:
        pass

    import streamlit.components.v1 as components

    return components.html


def render_print_css(*, print_mode: bool) -> None:
    css_parts: list[str] = [
        """
<style>
@page {
  size: A4;
  margin: 6mm;
}

/* Make layout more print-friendly */
.block-container {
  max-width: 900px;
}

.statement {
  font-family: "Pretendard", -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  color: #2d2d2d !important;
  background: #ffffff !important;
  line-height: 1.38;
  letter-spacing: -0.01em;
  font-size: 0.83rem;
}

.statement-card {
  background: #fbfbfb !important;
  border: 1px solid #d0d0d0;
  border-radius: 14px;
  padding: 14px 16px 10px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
}

.statement h2, .statement h3 {
  margin: 0;
  color: #202020 !important;
}

.statement h2 {
  font-size: 1.03rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.statement .statement-header {
  text-align: center;
  margin-bottom: 6px;
}

.statement .statement-meta-grid {
  margin-top: 4px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
}

.statement .statement-meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  padding: 4px 6px;
  border: 1px solid #d6d6d6;
  border-radius: 6px;
  background: #f2f2f2 !important;
}

.statement .statement-meta-label {
  min-width: 44px;
  font-size: 0.65rem;
  font-weight: 700;
  color: #5b5b5b !important;
  white-space: nowrap;
}

.statement .statement-meta-value {
  min-width: 0;
  font-size: 0.72rem;
  color: #202020 !important;
  white-space: nowrap;
}

.statement .statement-section-title {
  margin: 10px 0 5px;
  padding-left: 8px;
  border-left: 3px solid #5b5b5b;
  font-size: 0.84rem;
  font-weight: 700;
  color: #202020 !important;
}

.statement .settlement-section {
  border: 1px solid #d6d6d6;
  border-radius: 8px;
  padding: 6px 8px;
  background: #f6f6f6 !important;
}

.statement .settlement-section + .settlement-section {
  margin-top: 6px;
}

.statement .settlement-section-title {
  margin: 0 0 0.35rem 0;
  font-size: 0.77rem;
  font-weight: 700;
  color: #3b3b3b !important;
  letter-spacing: -0.01em;
}

.statement .statement-signoff {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid #d0d0d0;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: nowrap;
  gap: 10px;
}

.statement .statement-signoff-left {
  font-size: 0.79rem;
  color: #202020 !important;
  flex: 1 1 auto;
  white-space: nowrap;
}

.statement .statement-signoff-representative {
  flex: 0 0 auto;
  min-width: 130px;
  text-align: right;
  font-size: 0.79rem;
  color: #202020 !important;
  white-space: nowrap;
}

.statement .statement-signoff-seal {
  flex: 0 0 auto;
  min-width: 86px;
  display: flex;
  justify-content: flex-end;
}

.statement .statement-seal-wrap {
  margin-top: 2px;
  position: relative;
  min-height: 76px;
  min-width: 86px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.statement .statement-seal-label {
  position: relative;
  z-index: 1;
  text-align: center;
  white-space: nowrap;
}

.statement .statement-seal-image {
  width: 50px;
  height: 72px;
  object-fit: contain;
  opacity: 0.92;
  position: absolute;
  left: 50%;
  bottom: -24px;
  transform: translateX(-50%);
  z-index: 2;
  pointer-events: none;
}

.statement .muted {
  color: #5b5b5b !important;
  font-size: 0.69rem;
}

.statement table {
  width: 100%;
  border: 1px solid #d0d0d0;
  border-collapse: collapse;
  margin-top: 0.05rem;
  background: #ffffff !important;
}

.statement th, .statement td {
  border: 1px solid #d7d7d7;
  padding: 5px 6px;
  font-size: 0.75rem;
  vertical-align: top;
  color: #2d2d2d !important;
  background: #ffffff !important;
}

.statement th {
  background: #dddddd !important;
  color: #2f2f2f !important;
  font-weight: 700;
  border-bottom: 2px solid #c5c5c5 !important;
}

.statement table.charges tbody tr:nth-child(even) td {
  background: #efefef !important;
}

.statement .settlement-table th {
  width: 55%;
}

.statement .right {
  text-align: right;
}

.statement .nowrap {
  white-space: nowrap;
}

""".strip()
    ]

    if print_mode:
        css_parts.append(
            """
h1 { display: none !important; }
[data-testid="stHeader"] { display: none !important; }
[data-testid="stToolbar"] { display: none !important; }
header { display: none !important; }
[data-testid="stSidebar"] { display: none !important; }
.block-container { padding: 0 !important; }
""".strip()
        )

    css_parts.append(
        """
@media print {
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    color: #202020 !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* Hide Streamlit chrome */
  #MainMenu { visibility: hidden; }
  header { visibility: hidden; }
  footer { visibility: hidden; }
  [data-testid="stHeader"] { display: none !important; }
  [data-testid="stToolbar"] { display: none !important; }
  [data-testid="stSidebar"] { display: none !important; }
  [data-testid="stButton"] { display: none !important; }
  .no-print { display: none !important; }

  /* Remove extra paddings */
  .block-container { padding: 0 !important; }

  .statement {
    background: #ffffff !important;
    color: #2d2d2d !important;
  }
  .statement-card {
    border: 1px solid #c8c8c8 !important;
    border-radius: 0 !important;
    padding: 4px 6px 3px !important;
    box-shadow: none !important;
    background: #fcfcfc !important;
  }
  .statement h2, .statement h3, .statement strong {
    color: #202020 !important;
  }
  .statement .statement-meta-item {
    background: #f0f0f0 !important;
    border-color: #d1d1d1 !important;
  }
  .statement .statement-meta-label {
    color: #5b5b5b !important;
  }
  .statement .statement-meta-value {
    color: #202020 !important;
  }
  .statement .statement-section-title {
    color: #202020 !important;
    border-left-color: #5b5b5b !important;
  }
  .statement .settlement-section {
    background: #f4f4f4 !important;
    border-color: #d1d1d1 !important;
  }
  .statement .settlement-section-title {
    color: #3b3b3b !important;
  }
  .statement .statement-signoff-left,
  .statement .statement-signoff-representative,
  .statement .statement-signoff-seal {
    color: #202020 !important;
  }
  .statement .muted {
    color: #5b5b5b !important;
  }
  .statement table {
    background: #ffffff !important;
    border-color: #cbcbcb !important;
  }
  .statement th, .statement td {
    color: #2d2d2d !important;
    background: #ffffff !important;
    border-color: #d5d5d5 !important;
  }
  .statement th {
    background: #dddddd !important;
    color: #2f2f2f !important;
    border-bottom: 2px solid #c5c5c5 !important;
  }
  .statement table.charges tbody tr:nth-child(even) td {
    background: #efefef !important;
  }

  /* Print pagination: allow tables to split across pages (avoid big blank areas). */
  .statement table { page-break-inside: auto !important; break-inside: auto !important; }
  .statement thead { display: table-header-group; }
  .statement tfoot { display: table-footer-group; }
  .statement table:not(.charges) tr { page-break-inside: avoid !important; break-inside: avoid-page !important; }
  .statement table.charges tr { page-break-inside: auto !important; break-inside: auto !important; }

  /* Print: charge table column sizing + wrap long item text. */
  .statement table.charges { table-layout: fixed; }
  .statement table.charges th:nth-child(1),
  .statement table.charges td:nth-child(1) { width: 11%; }
  .statement table.charges th:nth-child(2),
  .statement table.charges td:nth-child(2) { width: 47%; }
  .statement table.charges th:nth-child(3),
  .statement table.charges td:nth-child(3) { width: 14%; }
  .statement table.charges th:nth-child(4),
  .statement table.charges td:nth-child(4) { width: 14%; }
  .statement table.charges th:nth-child(5),
  .statement table.charges td:nth-child(5) { width: 14%; }
  .statement table.charges td:nth-child(2) { overflow-wrap: anywhere; word-break: break-word; }
}
</style>
""".strip()
    )

    st.html("\n".join(css_parts))


def trigger_print_dialog() -> None:
    html_component = _components_html()
    html_component(
        """
<script>
try {
  window.parent.print();
} catch (e) {
  window.print();
}
</script>
        """.strip(),
        height=0,
        width=0,
    )
