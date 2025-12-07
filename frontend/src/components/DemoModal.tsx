import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Lottie from "lottie-react";
import wellnessDemo from "@/assets/lottie/wellness-demo.json";

interface DemoModalProps {
  open: boolean;
  onClose: () => void;
}

export default function DemoModal({ open, onClose }: DemoModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            Watch Demo
          </DialogTitle>
        </DialogHeader>

        <Lottie
          animationData={wellnessDemo}
          loop
          className="w-full h-72"
        />

        <p className="text-gray-600 mt-4 text-center">
          This is how your personalized wellness plan is generated based on your health profile.
        </p>
      </DialogContent>
    </Dialog>
  );
}
