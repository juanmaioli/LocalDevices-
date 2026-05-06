El descubrimiento de dispositivos en una red local se basa principalmente en un protocolo
  llamado ARP (Address Resolution Protocol). Aquí te explico el "paso a paso" de lo que hace
  tu app internamente:

  1. 📡 El Escaneo de IPs
  Cuando presionás el botón de escaneo, la librería local-devices identifica primero tu
  rango de red (por ejemplo, 192.168.1.1 al 192.168.1.255). Luego, envía un paquete muy
  pequeño (un "ping") a cada una de esas direcciones para ver quién responde.

  2. 📝 La Tabla ARP (El corazón del proceso)
  Cada vez que tu computadora se comunica con otro equipo en la misma red, el sistema
  operativo guarda una relación en una tabla interna llamada Tabla ARP. Esta tabla dice: "La
  IP X tiene la dirección física (MAC) Y".

  Tu app ejecuta un comando de sistema (como el arp -a que vimos antes) para leer esa tabla.
  Si un equipo respondió al "ping", su MAC aparecerá en la lista.

  3. 🔍 Resolución de Nombres (Hostname)
  Una vez que tiene la IP y la MAC, la app intenta averiguar el Hostname (el nombre del
  equipo). Esto lo hace consultando:
   * DNS Local: Le pregunta al router si ese equipo tiene un nombre registrado.
   * mDNS/NetBIOS: Protocolos que usan equipos Apple, Windows o Linux para "gritar" su
     nombre en la red (ej: iPhone-de-Juan.local).

  4. 🏢 Identificación del Fabricante (OUI)
  Finalmente, con los 6 primeros dígitos de la MAC que obtuvo de la tabla ARP, la app busca
  en la base de datos de la IEEE que importamos. Como esos números están asignados a
  empresas específicas, podemos saber que 00:04:4B es de NVIDIA, aunque el equipo no diga su
  nombre.

  ⚠️ Limitación Importante:
  Este método solo funciona para equipos en la misma red local (detrás del mismo router). No
  puede ver dispositivos fuera de tu casa/oficina porque los protocolos ARP no atraviesan
  internet por seguridad.

  ¡Es básicamente lo mismo que hace un guardia de seguridad pasando lista con un megáfono!
  📣📋✨

  ✦ ¡Hola Juan! Estuve investigando por qué la app se está salteando la IP 172.21.5.1. 🕵️‍♂️💻

  🔍 El Diagnóstico:
  Al revisar tu configuración de red, veo que tenés muchísimas interfaces virtuales (Docker,
  bridges, etc.).
   * Tu IP real es la 172.21.5.5 en la interfaz enp3s0.
   * El rango de esa red es 172.21.5.0/24.
   * La IP 172.21.5.1 es efectivamente tu Gateway/Router (el equipo aramisax1500.local que
     vimos antes).

  El problema: La librería local-devices a veces ignora el Gateway o no escanea
  correctamente todas las interfaces cuando hay tantas redes virtuales activas (como tus
  bridges de Docker 192.168.x.x).

  🛠️ La Solución:
  Voy a forzar a la app a que escanee específicamente tu rango de red real (172.21.5.0/24)
  para asegurarnos de que no se pierda el router.

  Actualizaré server.js para que detecte automáticamente tu red principal o use un rango
  definido.

  ¿Querés que aplique este ajuste ahora para intentar "ver" al router? 🚀🐳📡✨🟢




  4. 🔔 Alertas de Intrusos (Watchdog)
  Un modo "Guardia":
   * Si hacés un escaneo y aparece un dispositivo NUEVO (que no estaba en la DB), que la
     app haga sonar una pequeña alarma o te mande una notificación push al navegador.
   * Ideal para saber si un vecino se colgó de tu Wi-Fi.

  ---

  ¿Cuál te gusta más? Si me das el OK, podemos arrancar con la que prefieras. La de
  Exportación es la más rápida, la de Wake-on-LAN es la más "técnica/pro" y la del
  Dashboard es la que mejor queda visualmente. 🚀🐳📡✨🛡️📊
