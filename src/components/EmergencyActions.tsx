"use client";

export function EmergencyActions() {
  function uber() {
    // Deep link Uber. Si no hay app, abre web.
    window.location.href = "https://m.uber.com/ul/";
  }
  function taxi() {
    window.location.href = "tel:6003600000"; // marcar genérico, usuario reemplaza
  }
  function avisarAmigo() {
    const msg = encodeURIComponent(
      "Hola, te aviso por si acaso: estoy tomando y quiero tener a alguien al tanto.",
    );
    window.location.href = `sms:?&body=${msg}`;
  }
  function emergencia() {
    if (confirm("¿Llamar a emergencias 131 (SAMU)?")) {
      window.location.href = "tel:131";
    }
  }

  return (
    <section className="card space-y-2">
      <h3 className="font-bold">Botones de seguridad</h3>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={uber} className="btn-ghost">Pedir Uber</button>
        <button onClick={taxi} className="btn-ghost">Pedir taxi</button>
        <button onClick={avisarAmigo} className="btn-ghost">Avisar amigo</button>
        <button onClick={emergencia} className="btn-danger">Emergencia 131</button>
      </div>
      <p className="text-[11px] text-neutral-500">
        Si hay vómitos persistentes, confusión, respiración lenta, desmayo o pérdida de
        conciencia, llama a emergencias.
      </p>
    </section>
  );
}
