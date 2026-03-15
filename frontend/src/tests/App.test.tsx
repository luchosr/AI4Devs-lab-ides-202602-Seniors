import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders recruiter dashboard', () => {
  render(<App />);
  const heading = screen.getByText(/recruiter dashboard/i);
  expect(heading).toBeInTheDocument();
});
