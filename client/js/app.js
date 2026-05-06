document.addEventListener('DOMContentLoaded', () => {
    const btnScan = document.getElementById('btnScan');
    const loadingOverlay = document.getElementById('loading');
    const scanToast = new bootstrap.Toast(document.getElementById('scanToast'));
    const toastMessage = document.getElementById('toastMessage');
    const editModal = new bootstrap.Modal(document.getElementById('editModal'));
    const nmapModal = new bootstrap.Modal(document.getElementById('nmapModal'));
    const btnSaveDevice = document.getElementById('btnSaveDevice');
    const btnDeleteDevice = document.getElementById('btnDeleteDevice');
    const scanLogs = document.getElementById('scan-logs');
    const scanProgressText = document.getElementById('scan-progress-text');
    const nmapResults = document.getElementById('nmap-results');

    let currentDevices = [];
    let table = null;

    // Inicializar DataTable (Solo si no está inicializada)
    if (!$.fn.DataTable.isDataTable('#devicesTable')) {
        initDataTable();
    }

    // Limpiar modal de Nmap al cerrar
    document.getElementById('nmapModal').addEventListener('hidden.bs.modal', () => {
        nmapResults.innerHTML = '';
    });

    // Cargar dispositivos al iniciar
    fetchDevices();

    // Convertir Hostname a minúsculas automáticamente mientras se escribe
    document.getElementById('edit-hostname').addEventListener('input', function() {
        this.value = this.value.toLowerCase();
    });

    function initDataTable() {
        table = $('#devicesTable').DataTable({
            language: {
                url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            pageLength: 100,
            lengthChange: false,
            order: [[2, 'asc']], // Ordenar por IP por defecto
            columnDefs: [
                { targets: [0, 6, 7], orderable: false }, // Ícono, Estado y Acciones no ordenables
                { targets: 7, className: 'text-end text-nowrap' },
                { targets: 6, className: 'text-center' },
                { targets: 0, className: 'text-center' }
            ],
            responsive: true,
            drawCallback: function() {
                $('.dataTables_paginate .pagination').addClass('pagination-sm');
            }
        });
    }

    // Función para añadir logs a la terminal visual
    function addLog(message, type = 'info') {
        const time = new Date().toLocaleTimeString('es-AR', { hour12: false });
        const div = document.createElement('div');
        div.className = `mb-1 ${type === 'error' ? 'text-danger' : type === 'warn' ? 'text-warning' : 'text-success'}`;
        div.innerHTML = `<span class="text-white-50">[${time}]</span> > ${message}`;
        scanLogs.appendChild(div);
        const terminal = document.getElementById('scan-terminal');
        terminal.scrollTop = terminal.scrollHeight;
    }

    // Evento de escaneo
    btnScan.addEventListener('click', async () => {
        showLoading(true);
        scanLogs.innerHTML = '';
        
        addLog('Iniciando motor de descubrimiento...');
        addLog('Cargando base de datos OUI (IEEE)...');
        
        try {
            await new Promise(r => setTimeout(r, 600));
            addLog('Identificando interfaces de red físicas activas...');
            
            await new Promise(r => setTimeout(r, 600));
            addLog('Localizando puerta de enlace predeterminada (Gateway)...', 'warn');
            
            updateProgressText('Escaneando segmentos de red local...');
            
            const response = await fetch('/api/scan', { method: 'POST' });
            
            addLog('Enviando tramas ARP a 254 direcciones IPv4...');
            addLog('Recibiendo respuestas de dispositivos activos...');
            
            const data = await response.json();
            
            if (response.ok) {
                addLog(`Detección completada: ${data.count} equipos encontrados.`, 'info');
                addLog('Cruzando MACs con registros de fabricantes...');
                addLog('Actualizando base de datos persistente...', 'warn');
                addLog('¡Proceso finalizado correctamente!', 'info');
                
                await new Promise(r => setTimeout(r, 1000));
                
                toastMessage.textContent = `✅ Escaneo finalizado: ${data.count} dispositivos encontrados.`;
                scanToast.show();
                fetchDevices();
            } else {
                throw new Error(data.error || 'Error desconocido');
            }
        } catch (error) {
            addLog(`ERROR: ${error.message}`, 'error');
            alert('Error al escanear: ' + error.message);
        } finally {
            setTimeout(() => {
                showLoading(false);
            }, 1500);
        }
    });

    function updateProgressText(text) {
        if (scanProgressText) {
            scanProgressText.textContent = text;
        }
    }

    // Evento para copiar al portapapeles
    $(document).on('click', '.btn-copy', function() {
        const targetId = $(this).data('target');
        const text = document.getElementById(targetId).textContent;
        navigator.clipboard.writeText(text).then(() => {
            const originalHtml = $(this).html();
            $(this).html('<i class="bi bi-check2 text-success"></i>');
            setTimeout(() => { $(this).html(originalHtml); }, 2000);
        });
    });

    // Evento para abrir el modal al hacer clic en el botón de edición o en el nombre
    $(document).on('click', '.btn-edit, .clickable-name', function() {
        const mac = $(this).data('mac');
        const device = currentDevices.find(d => d.ld_mac === mac);
        if (device) openEditModal(device);
    });

    // Evento para ejecutar NMAP
    $(document).on('click', '.btn-nmap', async function() {
        const ip = $(this).data('ip');
        nmapResults.innerHTML = `<div class="spinner-border spinner-border-sm text-primary me-2" role="status"></div> Ejecutando nmap sobre ${ip}...`;
        nmapModal.show();

        try {
            const response = await fetch('/api/nmap', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ip })
            });
            const data = await response.json();
            if (response.ok) {
                nmapResults.innerHTML = data.output;
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            nmapResults.innerHTML = `<div class="text-danger">Error: ${error.message}</div>`;
        }
    });

    // Guardar cambios del dispositivo
    btnSaveDevice.addEventListener('click', async () => {
        const mac = document.getElementById('edit-mac').value;
        const updatedData = {
            ld_ip: document.getElementById('edit-ip').value,
            ld_hostname: document.getElementById('edit-hostname').value.toLowerCase(),
            ld_name: document.getElementById('edit-name').value,
            ld_vendor: document.getElementById('edit-vendor').value,
            ld_model: document.getElementById('edit-model').value,
            ld_status: document.getElementById('edit-status').value,
            ld_group: document.getElementById('edit-group').value,
            ld_icon: document.getElementById('edit-icon').value || '📺'
        };

        try {
            const response = await fetch(`/api/devices/${mac}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData)
            });

            if (response.ok) {
                editModal.hide();
                toastMessage.textContent = '✅ Dispositivo actualizado correctamente.';
                scanToast.show();
                fetchDevices();
            } else {
                const data = await response.json();
                throw new Error(data.error || 'Error al guardar');
            }
        } catch (error) {
            alert('Error al guardar: ' + error.message);
        }
    });

    // Eliminar registro del dispositivo
    btnDeleteDevice.addEventListener('click', async () => {
        const mac = document.getElementById('edit-mac').value;
        const deviceName = document.getElementById('edit-name').value || 'este dispositivo';

        if (!confirm(`¿Estás seguro de que querés borrar el registro de "${deviceName}"? Esta acción no se puede deshacer.`)) {
            return;
        }

        try {
            const response = await fetch(`/api/devices/${mac}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                editModal.hide();
                toastMessage.textContent = '🗑️ Registro eliminado correctamente.';
                scanToast.show();
                fetchDevices();
            } else {
                const data = await response.json();
                throw new Error(data.error || 'Error al eliminar');
            }
        } catch (error) {
            alert('Error al eliminar: ' + error.message);
        }
    });

    function openEditModal(dev) {
        document.getElementById('edit-mac').value = dev.ld_mac;
        document.getElementById('display-mac').textContent = dev.ld_mac;
        document.getElementById('edit-ip').value = dev.ld_ip;
        document.getElementById('display-ip').textContent = dev.ld_ip;
        document.getElementById('edit-hostname').value = dev.ld_hostname || '';
        document.getElementById('edit-name').value = dev.ld_name || '';
        document.getElementById('edit-vendor').value = dev.ld_vendor || '';
        document.getElementById('edit-model').value = dev.ld_model || '';
        document.getElementById('edit-status').value = dev.ld_status || '';
        document.getElementById('edit-group').value = dev.ld_group || '';
        document.getElementById('edit-icon').value = dev.ld_icon || '📺';
        editModal.show();
    }

    async function fetchDevices() {
        try {
            const response = await fetch('/api/devices');
            currentDevices = await response.json();
            renderDevices(currentDevices);
        } catch (error) {
            console.error('Error cargando dispositivos:', error);
        }
    }

    function renderDevices(devices) {
        table.clear();
        
        devices.forEach(dev => {
            let statusClass = 'bg-danger';
            let statusLabel = 'OFFLINE';

            if (dev.ld_status === 'online') {
                statusClass = 'bg-success';
                statusLabel = 'ONLINE';
            } else if (dev.ld_status === 'nuevo') {
                statusClass = 'bg-primary';
                statusLabel = 'NUEVO';
            }

            const ipOrder = dev.ld_ip.split('.').map(num => num.padStart(3, '0')).join('');

            table.row.add([
                `<div style="font-size: 1.5rem;">${dev.ld_icon || '📺'}</div>`,
                `<div class="clickable-name" style="cursor: pointer;" data-mac="${dev.ld_mac}">
                    <div class="fw-bold text-white">${dev.ld_name || 'Sin nombre'}</div>
                    <div class="small" style="color: #8b949e;">${dev.ld_hostname || ''}</div>
                </div>`,
                `<span style="display:none;">${ipOrder}</span><span class="text-white">${dev.ld_ip}</span>`,
                `<span class="mac-text text-white">${dev.ld_mac}</span>`,
                `<span class="text-white">${dev.ld_vendor || 'Desconocido'}</span>`,
                `<span class="text-white small">${formatDate(dev.ld_first_seen)}</span>`,
                `<span class="badge ${statusClass}" style="min-width: 70px;">${statusLabel}</span>`,
                `<div class="d-flex gap-2">
                    <button class="btn btn-outline-info btn-sm btn-nmap" data-ip="${dev.ld_ip}" title="Escaneo Nmap">
                        <i class="bi bi-shield-shaded"></i> Nmap
                    </button>
                    <button class="btn btn-outline-light btn-sm btn-edit" data-mac="${dev.ld_mac}" title="Editar">
                        <i class="bi bi-pencil"></i>
                    </button>
                </div>`
            ]);
        });

        table.draw();
    }

    function showLoading(show) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
        btnScan.disabled = show;
    }

    function formatDate(dateStr) {
        if (!dateStr) return 'Nunca';
        const date = new Date(dateStr);
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        const hh = String(date.getHours()).padStart(2, '0');
        const mm = String(date.getMinutes()).padStart(2, '0');
        return `${y}${m}${d} ${hh}:${mm}`;
    }
});
