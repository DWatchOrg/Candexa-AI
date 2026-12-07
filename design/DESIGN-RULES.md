
## Card standard (applies across the whole app)
- Cards in a row share one fixed height (CSS grid with grid-auto-rows); KPI tiles 132px, dashboard panels 400px.
- Content never pushes a card out of its frame: height:100%, overflow:hidden, lists capped to what fits, single-line text truncates with ellipsis + title tooltip.
- Every card that can hold more shows a "View all →" link to its full page.
- Grids reflow with repeat(auto-fit,minmax(min(100%,Npx),1fr)) so collapsing the sidebar or opening the Candexa panel never breaks cards.
- App shell: sidebar and top bar share one dark surface with no divider between them; only the content panel has a border.
