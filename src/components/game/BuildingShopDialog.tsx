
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
      <DialogContent className="font-body bg-[#2D2D7D] text-white border-4 border-blue-300">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Магазин</DialogTitle>
          <DialogDescription className="text-blue-200">
            Купите новые здания для вашего города.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto p-1">
          {Object.entries(BUILDING_DATA).map(([type, data]) => {
            const canAfford = coins >= data.price;
            return (
              <Card key={type} className="flex flex-col border-2 border-blue-300 bg-slate-600 text-white">
                <CardHeader>
                  <CardTitle className="font-headline text-xl">{data.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col items-center justify-center">
                    <div className="w-32 h-24 mb-4 relative">
                        <div style={{ backgroundColor: data.color, height: `${data.height}px` }} className={`w-[${data.width}px] absolute bottom-0 left-1/2 -translate-x-1/2`}></div>
                        <div style={{ borderBottomColor: data.roofColor}} className={`w-0 h-0 border-l-[${data.width/2}px] border-l-transparent border-r-[${data.width/2}px] border-r-transparent border-b-[${data.roofHeight}px] absolute bottom-[${data.height}px] left-1/2 -translate-x-1/2`}></div>
                    </div>
                  <div className="flex items-center font-bold text-lg">
                    <DollarSign className="w-5 h-5 mr-1 text-yellow-400" />
                    <span>{data.price}</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full font-headline border-2 border-blue-300 shadow-[2px_2px_0px_#87CEEB] active:shadow-none active:translate-x-0.5 active:translate-y-0.5"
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
