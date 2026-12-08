import { FormGroup, Input, Label, FormFeedback } from 'reactstrap';

// Campo de captura con el estilo del resto de la aplicación.
function CampoFormulario({ campo, valor, onChange, error, requerido = true }) {
  const numerico = campo.tipo === 'entero' || campo.tipo === 'decimal';
  return (
    <FormGroup>
      <Label>
        {campo.label}
        {requerido && <span style={{ color: 'red' }}>*</span>}
      </Label>
      <Input
        type={numerico ? 'number' : 'text'}
        step={campo.tipo === 'decimal' ? 'any' : campo.tipo === 'entero' ? '1' : undefined}
        min={numerico ? '0' : undefined}
        maxLength={campo.tipo === 'ean' ? 13 : undefined}
        inputMode={campo.tipo === 'ean' ? 'numeric' : undefined}
        placeholder={campo.placeholder}
        name={campo.name}
        value={valor ?? ''}
        onChange={onChange}
        invalid={!!error}
      />
      <FormFeedback>{error}</FormFeedback>
    </FormGroup>
  );
}

export default CampoFormulario;
