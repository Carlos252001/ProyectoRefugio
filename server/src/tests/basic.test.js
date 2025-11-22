// tests/basic.test.js
describe('Configuración inicial de pruebas', () => {
  test('Verificar que Jest funciona correctamente', () => {
    expect(1 + 1).toBe(2);
  });

  test('Verificar que el entorno de pruebas está activo', () => {
    const sistemaFunciona = true;
    expect(sistemaFunciona).toBe(true);
  });
});