<div class="space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-bold text-slate-900 dark:text-white">Customers &amp; Loyalty Members</h1>
      <p class="text-xs text-slate-500">Customer CRM directory, spending analytics, and tier classification</p>
    </div>
    <button id="btn-add-customer" type="button" class="btn btn-primary btn-sm">
      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
      <span>Add Customer</span>
    </button>
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="card p-5">
      <span class="text-xs font-semibold uppercase text-muted block mb-1">Total Customers</span>
      <div id="cust-kpi-total" class="text-xl font-bold text-text tabular-nums">8</div>
    </div>
    <div class="card p-5">
      <span class="text-xs font-semibold uppercase text-muted block mb-1">VIP Platinum &amp; Gold</span>
      <div id="cust-kpi-vip" class="text-xl font-bold text-amber-600 tabular-nums">3</div>
    </div>
    <div class="card p-5">
      <span class="text-xs font-semibold uppercase text-muted block mb-1">Cumulative LTV</span>
      <div id="cust-kpi-ltv" class="text-xl font-bold text-emerald-600 tabular-nums">Rp 34.810.000</div>
    </div>
    <div class="card p-5">
      <span class="text-xs font-semibold uppercase text-muted block mb-1">Avg Order Value</span>
      <div id="cust-kpi-aov" class="text-xl font-bold text-primary tabular-nums">Rp 621.607</div>
    </div>
  </div>

  <div class="card overflow-hidden">
    <table id="table-customers" class="data-table w-full">
      <thead>
        <tr>
          <th>Customer Profile</th>
          <th>Phone / Contact</th>
          <th>Loyalty Tier</th>
          <th>Orders</th>
          <th>Total Spending</th>
          <th>Last Order</th>
          <th class="text-right">Action</th>
        </tr>
      </thead>
      <tbody id="customers-tbody">
        <tr data-id="cust-01" data-name="Jessica Tanuwijaya" data-email="jess.tanu@gmail.com" data-phone="+62 811-9283-0011" data-avatar="assets/images/admin_avatar.jpg" data-orders-count="16" data-total-spending="16450000" data-last-order-date="2026-10-02" data-status="Active" data-tier="Platinum" data-loyalty-points="1690" data-join-date="2025-11-10">
          <td><div class="flex items-center gap-2.5"><img src="assets/images/admin_avatar.jpg" alt="Jessica Tanuwijaya" class="w-9 h-9 rounded-full object-cover border border-border" /><div><div class="font-bold text-xs text-text">Jessica Tanuwijaya</div><div class="text-[11px] text-muted">jess.tanu@gmail.com</div></div></div></td>
          <td class="font-mono text-xs text-muted">+62 811-9283-0011</td>
          <td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-500/15 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300">Platinum</span></td>
          <td class="tabular-nums font-semibold text-xs">16</td>
          <td data-order="16450000" class="tabular-nums font-bold text-xs">Rp 16.450.000</td>
          <td class="text-xs text-muted">2026-10-02</td>
          <td class="text-right"><button type="button" class="cust-view-btn btn btn-secondary btn-sm text-xs" data-id="cust-01">Profile</button></td>
        </tr>
        <tr data-id="cust-02" data-name="Dewi Lestari" data-email="dewi.lestari@outlook.com" data-phone="+62 818-4729-1100" data-avatar="assets/images/admin_avatar.jpg" data-orders-count="12" data-total-spending="6120000" data-last-order-date="2026-10-02" data-status="Active" data-tier="Gold" data-loyalty-points="1224" data-join-date="2025-12-05">
          <td><div class="flex items-center gap-2.5"><img src="assets/images/admin_avatar.jpg" alt="Dewi Lestari" class="w-9 h-9 rounded-full object-cover border border-border" /><div><div class="font-bold text-xs text-text">Dewi Lestari</div><div class="text-[11px] text-muted">dewi.lestari@outlook.com</div></div></div></td>
          <td class="font-mono text-xs text-muted">+62 818-4729-1100</td>
          <td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300">Gold</span></td>
          <td class="tabular-nums font-semibold text-xs">12</td>
          <td data-order="6120000" class="tabular-nums font-bold text-xs">Rp 6.120.000</td>
          <td class="text-xs text-muted">2026-10-02</td>
          <td class="text-right"><button type="button" class="cust-view-btn btn btn-secondary btn-sm text-xs" data-id="cust-02">Profile</button></td>
        </tr>
        <tr data-id="cust-03" data-name="Siti Rahmawati" data-email="siti.rahmawati@gmail.com" data-phone="+62 812-3456-7890" data-avatar="assets/images/admin_avatar.jpg" data-orders-count="8" data-total-spending="5290000" data-last-order-date="2026-10-02" data-status="Active" data-tier="Gold" data-loyalty-points="778" data-join-date="2026-02-14">
          <td><div class="flex items-center gap-2.5"><img src="assets/images/admin_avatar.jpg" alt="Siti Rahmawati" class="w-9 h-9 rounded-full object-cover border border-border" /><div><div class="font-bold text-xs text-text">Siti Rahmawati</div><div class="text-[11px] text-muted">siti.rahmawati@gmail.com</div></div></div></td>
          <td class="font-mono text-xs text-muted">+62 812-3456-7890</td>
          <td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300">Gold</span></td>
          <td class="tabular-nums font-semibold text-xs">8</td>
          <td data-order="5290000" class="tabular-nums font-bold text-xs">Rp 5.290.000</td>
          <td class="text-xs text-muted">2026-10-02</td>
          <td class="text-right"><button type="button" class="cust-view-btn btn btn-secondary btn-sm text-xs" data-id="cust-03">Profile</button></td>
        </tr>
        <tr data-id="cust-04" data-name="Budi Santoso" data-email="budi.santoso@yahoo.com" data-phone="+62 813-8822-1920" data-avatar="assets/images/admin_avatar.jpg" data-orders-count="5" data-total-spending="1850000" data-last-order-date="2026-10-02" data-status="Active" data-tier="Silver" data-loyalty-points="370" data-join-date="2026-04-20">
          <td><div class="flex items-center gap-2.5"><img src="assets/images/admin_avatar.jpg" alt="Budi Santoso" class="w-9 h-9 rounded-full object-cover border border-border" /><div><div class="font-bold text-xs text-text">Budi Santoso</div><div class="text-[11px] text-muted">budi.santoso@yahoo.com</div></div></div></td>
          <td class="font-mono text-xs text-muted">+62 813-8822-1920</td>
          <td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">Silver</span></td>
          <td class="tabular-nums font-semibold text-xs">5</td>
          <td data-order="1850000" class="tabular-nums font-bold text-xs">Rp 1.850.000</td>
          <td class="text-xs text-muted">2026-10-02</td>
          <td class="text-right"><button type="button" class="cust-view-btn btn btn-secondary btn-sm text-xs" data-id="cust-04">Profile</button></td>
        </tr>
        <tr data-id="cust-05" data-name="Ahmad Fauzi" data-email="ahmad.fauzi@korpora.co.id" data-phone="+62 856-7788-9901" data-avatar="assets/images/admin_avatar.jpg" data-orders-count="4" data-total-spending="1290000" data-last-order-date="2026-10-02" data-status="Active" data-tier="Silver" data-loyalty-points="258" data-join-date="2026-05-18">
          <td><div class="flex items-center gap-2.5"><img src="assets/images/admin_avatar.jpg" alt="Ahmad Fauzi" class="w-9 h-9 rounded-full object-cover border border-border" /><div><div class="font-bold text-xs text-text">Ahmad Fauzi</div><div class="text-[11px] text-muted">ahmad.fauzi@korpora.co.id</div></div></div></td>
          <td class="font-mono text-xs text-muted">+62 856-7788-9901</td>
          <td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">Silver</span></td>
          <td class="tabular-nums font-semibold text-xs">4</td>
          <td data-order="1290000" class="tabular-nums font-bold text-xs">Rp 1.290.000</td>
          <td class="text-xs text-muted">2026-10-02</td>
          <td class="text-right"><button type="button" class="cust-view-btn btn btn-secondary btn-sm text-xs" data-id="cust-05">Profile</button></td>
        </tr>
        <tr data-id="cust-06" data-name="Hendra Kusuma" data-email="hendra.k@gmail.com" data-phone="+62 812-9900-1122" data-avatar="assets/images/admin_avatar.jpg" data-orders-count="6" data-total-spending="2150000" data-last-order-date="2026-10-01" data-status="Active" data-tier="Silver" data-loyalty-points="430" data-join-date="2026-03-01">
          <td><div class="flex items-center gap-2.5"><img src="assets/images/admin_avatar.jpg" alt="Hendra Kusuma" class="w-9 h-9 rounded-full object-cover border border-border" /><div><div class="font-bold text-xs text-text">Hendra Kusuma</div><div class="text-[11px] text-muted">hendra.k@gmail.com</div></div></div></td>
          <td class="font-mono text-xs text-muted">+62 812-9900-1122</td>
          <td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">Silver</span></td>
          <td class="tabular-nums font-semibold text-xs">6</td>
          <td data-order="2150000" class="tabular-nums font-bold text-xs">Rp 2.150.000</td>
          <td class="text-xs text-muted">2026-10-01</td>
          <td class="text-right"><button type="button" class="cust-view-btn btn btn-secondary btn-sm text-xs" data-id="cust-06">Profile</button></td>
        </tr>
        <tr data-id="cust-07" data-name="Nadia Salsabila" data-email="nadia.salsa@gmail.com" data-phone="+62 878-1122-3344" data-avatar="assets/images/admin_avatar.jpg" data-orders-count="2" data-total-spending="740000" data-last-order-date="2026-10-01" data-status="Active" data-tier="Bronze" data-loyalty-points="148" data-join-date="2026-07-12">
          <td><div class="flex items-center gap-2.5"><img src="assets/images/admin_avatar.jpg" alt="Nadia Salsabila" class="w-9 h-9 rounded-full object-cover border border-border" /><div><div class="font-bold text-xs text-text">Nadia Salsabila</div><div class="text-[11px] text-muted">nadia.salsa@gmail.com</div></div></div></td>
          <td class="font-mono text-xs text-muted">+62 878-1122-3344</td>
          <td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">Bronze</span></td>
          <td class="tabular-nums font-semibold text-xs">2</td>
          <td data-order="740000" class="tabular-nums font-bold text-xs">Rp 740.000</td>
          <td class="text-xs text-muted">2026-10-01</td>
          <td class="text-right"><button type="button" class="cust-view-btn btn btn-secondary btn-sm text-xs" data-id="cust-07">Profile</button></td>
        </tr>
        <tr data-id="cust-08" data-name="Rian Pratama" data-email="rian.pratama@gmail.com" data-phone="+62 821-4455-6677" data-avatar="assets/images/admin_avatar.jpg" data-orders-count="3" data-total-spending="920000" data-last-order-date="2026-10-01" data-status="Active" data-tier="Bronze" data-loyalty-points="184" data-join-date="2026-06-25">
          <td><div class="flex items-center gap-2.5"><img src="assets/images/admin_avatar.jpg" alt="Rian Pratama" class="w-9 h-9 rounded-full object-cover border border-border" /><div><div class="font-bold text-xs text-text">Rian Pratama</div><div class="text-[11px] text-muted">rian.pratama@gmail.com</div></div></div></td>
          <td class="font-mono text-xs text-muted">+62 821-4455-6677</td>
          <td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">Bronze</span></td>
          <td class="tabular-nums font-semibold text-xs">3</td>
          <td data-order="920000" class="tabular-nums font-bold text-xs">Rp 920.000</td>
          <td class="text-xs text-muted">2026-10-01</td>
          <td class="text-right"><button type="button" class="cust-view-btn btn btn-secondary btn-sm text-xs" data-id="cust-08">Profile</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
