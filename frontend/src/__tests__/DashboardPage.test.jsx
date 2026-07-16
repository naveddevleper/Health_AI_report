import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';

describe('DashboardPage', () => {
  it('renders summary cards and chart labels', () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/overview/i)).toBeInTheDocument();
    expect(screen.getByText(/health insights/i)).toBeInTheDocument();
    expect(screen.getByText(/trend/i)).toBeInTheDocument();
  });
});
