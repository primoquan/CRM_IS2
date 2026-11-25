// HU-13: los 4 cambios de la conversión a venta. Siempre se llaman dentro de una transacción.

// Bloquea el vehículo y devuelve su estado (nadie más lo puede vender mientras dura la transacción)
export async function bloquearVehiculo(idVehiculo, bd) {
  const { rows } = await bd.query(
    `SELECT estado, marca, modelo, anio FROM vehiculo WHERE id_vehiculo = $1 FOR UPDATE`,
    [idVehiculo],
  );
  return rows[0] || null;
}

// 1. Registrar la venta (id_cotizacion e id_vehiculo son UNIQUE: la base de datos impide duplicados)
export async function crear({ idCotizacion, idCliente, idUsuario, idVehiculo, montoFinal, formaPago }, bd) {
  const { rows } = await bd.query(
    `INSERT INTO venta (id_cotizacion, id_cliente, id_usuario, id_vehiculo, monto_final, forma_pago)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_venta AS id`,
    [idCotizacion, idCliente, idUsuario, idVehiculo, montoFinal, formaPago],
  );
  return rows[0].id;
}

// 2. El vehículo pasa a Vendido
export async function marcarVehiculoVendido(idVehiculo, bd) {
  await bd.query(`UPDATE vehiculo SET estado = 'Vendido' WHERE id_vehiculo = $1`, [idVehiculo]);
}

// 3. El prospecto pasa a Ganado (ya no necesita próximo contacto)
export async function marcarProspectoGanado(idProspecto, bd) {
  await bd.query(
    `UPDATE prospecto SET etapa = 'Ganado', fecha_proximo_contacto = NULL, motivo_perdida = NULL, cerrado_en = NOW()
      WHERE id_prospecto = $1`,
    [idProspecto],
  );
}

// 4. El cliente pasa a Activo (si ya era Frecuente, se queda Frecuente)
export async function marcarClienteActivo(idCliente, bd) {
  await bd.query(
    `UPDATE cliente SET clasificacion = 'Activo'
      WHERE id_cliente = $1 AND clasificacion <> 'Frecuente'`,
    [idCliente],
  );
}
