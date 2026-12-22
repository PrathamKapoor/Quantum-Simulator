# QuantumLab design references

This iteration uses the inspection → implementation → browser QA workflow from
[JCodesMore's AI Website Cloner template](https://github.com/JCodesMore/ai-website-cloner-template).
It adapts that workflow to the existing Vite/React application rather than
replacing the scientific backend or migrating to the template's Next.js scaffold.

## Reference selection

| Minimal Gallery entry | Design principle | QuantumLab implementation |
|---|---|---|
| [Raycast](https://minimal.gallery/raycast/) | Keyboard-first discovery and clear hierarchy | Search every workspace using Ctrl/Cmd+K, filtering, arrows, Enter and Escape. |
| [Huly](https://minimal.gallery/huly/) | Product-led presentation and restrained surfaces | Structured workspace dashboard with a runnable Bell-pair experiment above the lab directory. |
| [Making Software](https://minimal.gallery/making-software/) | Technical editorial diagrams | Original Bell-state circuit schematic with ideal probabilities, restrained grid, monospace annotations and reduced-motion support. |

Reference review used the public pages and indexed visual previews, not a
pixel-for-pixel capture of the reference sites. No external branding, code,
artwork, or proprietary interface is reproduced. The motion is illustrative,
not a physical depiction of qubit propagation. The output panel executes the
actual backend; the diagram shows the expected ideal probabilities.

## QA

- Desktop and narrow-screen browser screenshots, with manual visual inspection.
- Browser tests for keyboard search, focus restoration, real Bell simulation,
  390 px layout and reduced motion.
- Existing route smoke tests and circuit regression tests remain applicable.
- Production build and lint are run separately.
