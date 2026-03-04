import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface Hotel {
  id: string;
  name: string;
  city: string;
}

interface HotelAssignmentFormProps {
  hotels: Hotel[];
  formData: {
    hotelId: string;
    roomNumber: string;
    checkInDate: string;
    checkOutDate: string;
    specialRequests: string;
  };
  onUpdateField: (field: string, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
  saveLabel?: string;
}

export default function HotelAssignmentForm({
  hotels,
  formData,
  onUpdateField,
  onSave,
  onCancel,
  saving,
  saveLabel = 'Save Assignment',
}: HotelAssignmentFormProps) {
  return (
    <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Hotel *</Label>
          <Select
            value={formData.hotelId}
            onValueChange={(value) => onUpdateField('hotelId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select hotel" />
            </SelectTrigger>
            <SelectContent>
              {hotels.map((hotel) => (
                <SelectItem key={hotel.id} value={hotel.id}>
                  {hotel.name} - {hotel.city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Room Number</Label>
          <Input
            value={formData.roomNumber}
            onChange={(e) => onUpdateField('roomNumber', e.target.value)}
            placeholder="e.g., 302"
          />
        </div>
        <div>
          <Label>Check-in Date *</Label>
          <Input
            type="date"
            value={formData.checkInDate}
            onChange={(e) => onUpdateField('checkInDate', e.target.value)}
          />
        </div>
        <div>
          <Label>Check-out Date *</Label>
          <Input
            type="date"
            value={formData.checkOutDate}
            onChange={(e) => onUpdateField('checkOutDate', e.target.value)}
          />
        </div>
      </div>
      <div>
        <Label>Special Requests</Label>
        <Textarea
          value={formData.specialRequests}
          onChange={(e) => onUpdateField('specialRequests', e.target.value)}
          placeholder="Any special requirements..."
          rows={2}
        />
      </div>
      <div className="flex gap-2">
        <Button
          onClick={onSave}
          disabled={saving || !formData.hotelId}
        >
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {saveLabel}
        </Button>
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
