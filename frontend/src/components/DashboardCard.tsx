import React from 'react';
import { Card } from './ui/card';

interface Props {
  title: string;
  children: React.ReactNode;
}

const DashboardCard = ({ title, children }: Props) => {
  return (
    <Card className="p-4">
      <h3 className="font-semibold text-lg mb-3">{title}</h3>
      <div>{children}</div>
    </Card>
  );
};

export default DashboardCard;
