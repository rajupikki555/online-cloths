import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, MapPin, Trash2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Addresses = () => {
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      name: 'Home',
      fullName: 'John Doe',
      phone: '9876543210',
      address: '123 Main Street, Apt 4B',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      isDefault: true
    }
  ]);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (addresses.length === 0) {
      formData.isDefault = true;
    }

    setAddresses([...addresses, { ...formData, id: Date.now() }]);
    setFormData({ name: '', fullName: '', phone: '', address: '', city: '', state: '', pincode: '' });
    setIsEditing(false);
    toast.success('Address added');
  };

  const handleDelete = (id) => {
    setAddresses(addresses.filter(a => a.id !== id));
    toast.success('Address deleted');
  };

  const handleSetDefault = (id) => {
    setAddresses(addresses.map(a => ({
      ...a,
      isDefault: a.id === id
    })));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">My Addresses</h2>
        <button
          onClick={() => setIsEditing(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          Add Address
        </button>
      </div>

      {/* Add/Edit Form */}
      {isEditing && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6"
        >
          <h3 className="font-bold mb-4">Add New Address</h3>
          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Address Label</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Home / Office"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="input-field"
                rows={2}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">State</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Pincode</label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>
            <div className="flex items-end gap-4">
              <button type="submit" className="btn-primary">
                Save Address
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Address List */}
      <div className="grid md:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <motion.div
            key={addr.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-white dark:bg-gray-800 rounded-xl p-6 border-2 ${
              addr.isDefault ? 'border-primary-500' : 'border-transparent'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin size={20} className="text-primary-500" />
                <span className="font-bold">{addr.name}</span>
                {addr.isDefault && (
                  <span className="bg-primary-100 text-primary-500 text-xs px-2 py-1 rounded">
                    Default
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(addr.id)}
                  className="p-2 hover:bg-red-50 text-red-500 rounded-lg"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <p className="font-medium">{addr.fullName}</p>
            <p className="text-sm text-gray-500">{addr.phone}</p>
            <p className="text-sm mt-2">
              {addr.address}, {addr.city}, {addr.state} - {addr.pincode}
            </p>

            {!addr.isDefault && (
              <button
                onClick={() => handleSetDefault(addr.id)}
                className="text-sm text-primary-500 mt-4 hover:underline"
              >
                Set as default
              </button>
            )}
          </motion.div>
        ))}

        {addresses.length === 0 && !isEditing && (
          <div className="col-span-2 text-center py-12 text-gray-500">
            No addresses saved yet
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Addresses;