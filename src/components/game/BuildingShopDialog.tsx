"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { BUILDING_DATA } from '@/lib/constants';
import type { BuildingType } from '@/lib/types';
import { DollarSign } from 'lucide-react';

interface BuildingShopDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  coins: number;
  onPurchase: (buildingType: BuildingType) => void;
}

const BuildingShopDialog: React.FC<BuildingShopDialogProps> = ({ isOpen, onOpenChange, coins, onPurchase }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="font-body border-4 border-black shadow-[8px_8px_0px_#000]">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Магазин зданий</DialogTitle>
          <DialogDescription>
            Купите новые здания, чтобы сделать ваш город круче!
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto p-1">
          {Object.entries(BUILDING_DATA).map(([type, data]) => {
            const canAfford = coins >= data.price;
            return (
              <Card key={type} className="flex flex-col border-2 border-black">
                <CardHeader>
                  <CardTitle className="font-headline text-xl">{data.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col items-center justify-center">
                  <div style={{ backgroundColor: data.color }} className="w-24 h-16 border-2 border-black mb-4"></div>
                  <div className="flex items-center font-bold text-lg">
                    <DollarSign className="w-5 h-5 mr-1 text-primary-foreground fill-primary" />
                    <span>{data.price}</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full font-headline border-2 border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-0.5 active:translate-y-0.5"
                    onClick={() => onPurchase(type as BuildingType)}
                    disabled={!canAfford}
                  >
                    Купить
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BuildingShopDialog;
