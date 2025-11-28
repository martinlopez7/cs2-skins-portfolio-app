import React from 'react';

const SkinCard = ({ skin, type, onAction, wearOptions, onWearChange, profitData }) => {
  // type puede ser 'catalog' o 'inventory'
  
  const isInventory = type === 'inventory';

  return (
    <div className={`skin-card ${isInventory ? 'inventory-card' : 'catalog-card'}`}>
      
      {/* IMAGEN Y NOMBRE */}
      <div className="card-image-container">
        <img src={skin.image || skin.imageUrl} alt={skin.name} />
      </div>
      
      <div className="card-info">
        <h3>{skin.name || skin.marketHashName}</h3>
        
        {/* LÓGICA DE PRECIO (Solo Inventario) */}
        {isInventory && (
          <div className="price-info">
             {/* Precio Actual (Steam) */}
             <div style={{marginBottom: '5px'}}>
               Valor: <span className="current-price">{skin.price || 'N/A'}</span>
             </div>

             {/* Precio Compra (Usuario) - SOLO SI EXISTE */}
             {skin.purchasePrice && (
               <div style={{ fontSize: '0.8rem', color: '#888' }}>
                 Compra: {skin.purchasePrice.toFixed(2)}€
               </div>
             )}

             {/* Profit (La etiqueta verde/roja que pasamos desde el padre) */}
             {profitData}
          </div>
        )}

        {/* SELECTOR DE DESGASTE (Solo Catálogo) */}
        {!isInventory && (
          <select 
            className="wear-select"
            defaultValue=""
            onChange={(e) => onWearChange(skin.id, e.target.value)}
          >
            <option value="" disabled>Elige estado...</option>
            {skin.wears?.map(w => (
                <option key={w.id} value={w.name}>{w.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* BOTÓN DE ACCIÓN */}
      <button 
        className={`action-btn ${isInventory ? 'delete-btn' : 'add-btn'}`}
        onClick={() => onAction(skin)}
      >
        {isInventory ? '🗑️ Borrar' : 'Añadir +'}
      </button>
    </div>
  );
};

export default SkinCard;