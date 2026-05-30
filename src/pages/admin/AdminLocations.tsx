import { useEffect, useState } from "react";
import { Plus, Edit, Trash2, MapPin, DollarSign, Car, Search } from "lucide-react";
import api from "@/api/axios";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ParkingLocation {
  id: number;
  name: string;
  place_name: string;
  address: string;
  price_per_hour: number;
  total_slots: number;
  available_slots: number;
  image: string;
}

interface LocationFormData {
  name: string;
  placeName: string;
  address: string;
  pricePerHour: string;
  totalSlots: string;
}

const defaultFormData: LocationFormData = {
  name: "",
  placeName: "",
  address: "",
  pricePerHour: "",
  totalSlots: "",
};

export default function AdminLocations() {
  const [locations, setLocations] = useState<ParkingLocation[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<LocationFormData>(defaultFormData);
  const [image, setImage] = useState<File | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<ParkingLocation | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  /* ================= FETCH LOCATIONS ================= */
  const fetchLocations = async () => {
    try {
      const res = await api.get("/locations");
      setLocations(res.data);
    } catch {
      toast.error("Failed to load locations");
    }
  };

  useEffect(() => {
    fetchLocations();
    const interval = setInterval(fetchLocations, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  /* ================= FORM HANDLERS ================= */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = (location: ParkingLocation) => {
    setSelectedLocation(location);
    setFormData({
      name: location.name,
      placeName: location.place_name || "",
      address: location.address,
      pricePerHour: location.price_per_hour.toString(),
      totalSlots: location.total_slots.toString(),
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this location?")) return;
    try {
      await api.delete(`/admin/location/${id}`);
      toast.success("Location deleted");
      fetchLocations();
    } catch {
      toast.error("Failed to delete location");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("place_name", formData.placeName);
      data.append("address", formData.address);
      data.append("price_per_hour", formData.pricePerHour);
      data.append("total_slots", formData.totalSlots);

      if (image) {
        data.append("image", image);
      }

      if (selectedLocation) {
        // Update existing
        await api.put(`/admin/location/${selectedLocation.id}`, data);
        toast.success("Location updated successfully");
      } else {
        // Create new
        await api.post("/admin/location", data);
        toast.success("Location added successfully");
      }

      setShowModal(false);
      setFormData(defaultFormData);
      setImage(null);
      setSelectedLocation(null);
      fetchLocations();
    } catch {
      toast.error("Failed to save location");
    }
  };

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">Locations</h1>
          <p className="text-muted-foreground">
            Manage your parking locations
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Search Bar */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, place or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-premium pl-10 h-10 text-sm"
            />
          </div>

          <button
            onClick={() => {
              setSelectedLocation(null);
              setFormData(defaultFormData);
              setShowModal(true);
            }}
            className="btn-primary whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Add Location
          </button>
        </div>
      </div>

      {/* Locations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {locations
          .filter(loc =>
            loc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (loc.place_name && loc.place_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            loc.address.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .map((location) => (
            <div key={location.id} className="glass-card overflow-hidden">
              <div className="h-40 overflow-hidden">
                <img
                  src={`http://localhost:8000/uploads/${location.image}`}
                  alt={location.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-4">
                <h3 className="font-display font-semibold text-lg mb-2">
                  {location.name}
                </h3>

                <div className="flex items-center gap-1 text-muted-foreground text-sm mb-4">
                  <MapPin className="w-4 h-4" />
                  <span className="truncate">{location.address}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-secondary rounded-lg p-2 text-center">
                    <DollarSign className="w-4 h-4 mx-auto text-primary mb-1" />
                    <p className="text-xs text-muted-foreground">Price</p>
                    <p className="font-semibold">
                      ₹{location.price_per_hour}/hr
                    </p>
                  </div>

                  <div className="bg-secondary rounded-lg p-2 text-center">
                    <Car className="w-4 h-4 mx-auto text-primary mb-1" />
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="font-semibold">{location.total_slots}</p>
                  </div>

                  <div className="bg-secondary rounded-lg p-2 text-center">
                    <Car className="w-4 h-4 mx-auto text-green-500 mb-1" />
                    <p className="text-xs text-muted-foreground">Free</p>
                    <p className="font-semibold">
                      {location.available_slots}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(location)}
                    className="flex-1 btn-outline text-sm py-2"
                  >
                    <Edit className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(location.id)}
                    className="btn-outline text-destructive hover:bg-destructive/10 text-sm py-2 px-3"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Add Location Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedLocation ? 'Edit Location' : 'Add New Location'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Location name"
              value={formData.name}
              onChange={handleChange}
              className="input-premium"
              required
            />

            <input
              type="text"
              name="placeName"
              placeholder="Place Name"
              value={formData.placeName}
              onChange={handleChange}
              className="input-premium"
            />

            <input
              type="text"
              name="address"
              placeholder="Address"
              value={formData.address}
              onChange={handleChange}
              className="input-premium"
              required
            />

            <input
              type="number"
              name="pricePerHour"
              placeholder="Price per hour"
              value={formData.pricePerHour}
              onChange={handleChange}
              className="input-premium"
              required
            />

            <input
              type="number"
              name="totalSlots"
              placeholder="Total slots"
              value={formData.totalSlots}
              onChange={handleChange}
              className="input-premium"
              required
            />

            {/* Image upload */}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="input-premium"
              required
            />

            <button type="submit" className="btn-primary w-full">
              {selectedLocation ? 'Update Location' : 'Add Location'}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}