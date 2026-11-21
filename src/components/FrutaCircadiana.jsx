import React from 'react';

export default function FrutaCircadiana() {
  return (
    <div style={{
      background: 'var(--black-card)', 
      border: '1px solid var(--black-border)', 
      borderRadius: 'var(--radius-md)',
      padding: '20px', 
      marginTop: '20px', 
      color: 'var(--white-soft)', 
      fontFamily: "var(--font-ui)"
    }}>
      <h3 style={{ color: 'var(--gold-mid)', margin: '0 0 15px 0', fontSize: '0.9rem', fontWeight: 900, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
        Nutrición Táctica: Fruta Circadiana
      </h3>
      <p style={{ color: 'var(--white-dim)', fontSize: '0.78rem', marginBottom: '15px', lineHeight: '1.4' }}>
        <strong>LA FRUTA CORRECTA EN SU MEJOR MOMENTO. 🍎🍌</strong>
        <br/><br/>
        La fruta siempre es buena, pero hay momentos del día en que ciertas frutas te dan más de lo que buscas. No se trata de reglas rígidas ni prohibiciones, sino de aprovechar mejor lo que ya comes. Esta es la guía sencilla que vale la pena tener en mente.
      </p>
      <ul style={{ paddingLeft: '20px', color: 'var(--white-soft)', fontSize: '0.75rem', lineHeight: '1.6', margin: 0 }}>
        <li style={{ marginBottom: '10px' }}>
          <strong style={{ color: 'var(--gold-light)' }}>🌅 En la mañana, para energía:</strong> plátano, mango, uvas. Son frutas con azúcares naturales que dan un impulso limpio para arrancar el día o antes de moverte.
        </li>
        <li style={{ marginBottom: '10px' }}>
          <strong style={{ color: 'var(--gold-light)' }}>☀️ A media mañana o como snack:</strong> manzana, pera, cítricos. Su fibra y su agua sacian y sostienen la energía sin bajones bruscos.
        </li>
        <li style={{ marginBottom: '10px' }}>
          <strong style={{ color: 'var(--gold-light)' }}>🥗 Antes de comidas o para cuidar el azúcar:</strong> frutos rojos (arándanos, frambuesas, fresas). Son bajos en azúcar y altísimos en antioxidantes.
        </li>
        <li>
          <strong style={{ color: 'var(--gold-light)' }}>🌙 En la noche, con calma:</strong> kiwi o cerezas. El kiwi se asocia con mejor descanso, y las cerezas aportan compuestos ligados al sueño. Suaves para cerrar el día.
        </li>
      </ul>
    </div>
  );
}

