import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

describe('App routing', () => {
  it('renders DoctorAgenda component for /doctor/agenda route', () => {
    render(
      <MemoryRouter initialEntries={['/doctor/agenda']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/Doctor Agenda/i)).toBeInTheDocument();
  });

  it('renders DoctorPatients component for /doctor/patients route', () => {
    render(
      <MemoryRouter initialEntries={['/doctor/patients']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/Doctor Patients/i)).toBeInTheDocument();
  });

  it('renders DoctorChat component for /doctor/chat route', () => {
    render(
      <MemoryRouter initialEntries={['/doctor/chat']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/Doctor Chat/i)).toBeInTheDocument();
  });
});
