import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CuttingPage from './page';

jest.mock('@/components/LogoutButton', () => {
  const MockLogoutButton = () => <button>Logout</button>;
  MockLogoutButton.displayName = 'MockLogoutButton';
  return MockLogoutButton;
});

const getCalculateButton = () => {
  const buttons = screen.getAllByText(/calcular/i);
  return buttons.find((b) => b.tagName === 'BUTTON');
};

describe('CuttingPage', () => {
  it('renders correctly', () => {
    render(<CuttingPage />);
    expect(screen.getByText('Herramienta de corte')).toBeInTheDocument();
  });

  it('clears number of cuts input without crashing', async () => {
    render(<CuttingPage />);
    const input = screen.getByLabelText(/cuántas medidas/i);
    await userEvent.type(input, '2');
    await userEvent.clear(input);
    expect(input).toHaveDisplayValue('');
  });

  it('generates correct number of input blocks', async () => {
    render(<CuttingPage />);
    const input = screen.getByLabelText(/cuántas medidas/i);
    await userEvent.type(input, '2');

    const lengthInputs = await screen.findAllByLabelText(/longitud del corte/i);
    const quantityInputs = await screen.findAllByLabelText(/cantidad:/i);

    expect(lengthInputs).toHaveLength(2);
    expect(quantityInputs).toHaveLength(2);
  });

  it('shows validation errors when inputs are empty', async () => {
    render(<CuttingPage />);
    const input = screen.getByLabelText(/cuántas medidas/i);
    await userEvent.type(input, '1');

    const button = getCalculateButton();
    await userEvent.click(button!);

    expect(await screen.findByText(/introduce una longitud válida/i)).toBeInTheDocument();
    expect(await screen.findByText(/introduce una cantidad válida/i)).toBeInTheDocument();
  });

  it('warns for tight fit with small leftover (≤ 10mm)', async () => {
    render(<CuttingPage />);
    const numInput = screen.getByLabelText(/cuántas medidas/i);
    await userEvent.type(numInput, '1');

    const lengthInput = await screen.findByLabelText(/longitud del corte/i);
    const quantityInput = await screen.findByLabelText(/cantidad:/i);

    await userEvent.type(lengthInput, '645');
    await userEvent.type(quantityInput, '1');

    const button = getCalculateButton();
    await userEvent.click(button!);

    expect(await screen.findByText(/necesitas 1 barra/i)).toBeInTheDocument();
    expect(await screen.findByText(/sobrantes iguales o menores a 10 mm/i)).toBeInTheDocument();
  });

  it('warns if cuts exactly match bar length (650mm)', async () => {
    render(<CuttingPage />);
    const numInput = screen.getByLabelText(/cuántas medidas/i);
    await userEvent.type(numInput, '1');

    const lengthInput = await screen.findByLabelText(/longitud del corte/i);
    const quantityInput = await screen.findByLabelText(/cantidad:/i);

    await userEvent.type(lengthInput, '216.66');
    await userEvent.type(quantityInput, '3');

    const button = getCalculateButton();
    await userEvent.click(button!);

    expect(await screen.findByText(/necesitas/i)).toBeInTheDocument();

    const warningText = screen.getByText((content) =>
      content.includes('sobrantes iguales') || content.includes('ajustan exactamente')
    );
    expect(warningText).toBeInTheDocument();
  });

  it('handles high quantity of cuts correctly', async () => {
    render(<CuttingPage />);
    const numInput = screen.getByLabelText(/cuántas medidas/i);
    await userEvent.type(numInput, '1');

    const lengthInput = await screen.findByLabelText(/longitud del corte/i);
    const quantityInput = await screen.findByLabelText(/cantidad:/i);

    await userEvent.type(lengthInput, '100');
    await userEvent.type(quantityInput, '13');

    const button = getCalculateButton();
    await userEvent.click(button!);

    expect(await screen.findByText(/necesitas/i)).toBeInTheDocument();

    const possibleWarnings = [
      /sobrantes iguales o menores a 10 mm/i,
      /ajustan exactamente a la longitud de la barra/i,
    ];

    const foundWarning = possibleWarnings.some((regex) => {
      try {
        expect(screen.getByText(regex)).toBeInTheDocument();
        return true;
      } catch {
        return false;
      }
    });

    expect(foundWarning).toBe(true);
  });

  it('resets form on cancel', async () => {
    render(<CuttingPage />);
    const numInput = screen.getByLabelText(/cuántas medidas/i);
    await userEvent.type(numInput, '1');

    const cancelButton = screen.getByText(/cancelar/i);
    await userEvent.click(cancelButton);

    expect(numInput).toHaveDisplayValue('');
    expect(screen.queryByLabelText(/longitud del corte/i)).not.toBeInTheDocument();
  });
});
