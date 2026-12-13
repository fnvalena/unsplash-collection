// Almacén en MongoDB (por ejemplo, MongoDB Atlas) usando Mongoose.
import dns from 'node:dns';
import mongoose from 'mongoose';

// Las cadenas mongodb+srv necesitan una consulta DNS de tipo SRV que algunos
// routers o DNS de Windows rechazan (error "querySrv ECONNREFUSED").
// Se usan DNS públicos solo para este proceso; MONGODB_DNS=system lo desactiva.
if (process.env.MONGODB_DNS !== 'system') {
  dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()]);
}
import { toSummary, toDetail } from './summary.js';

const imageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    width: Number,
    height: Number,
    color: String,
    alt: String,
    createdAt: String,
    urls: { small: String, regular: String, full: String },
    user: { name: String, username: String, avatar: String, link: String },
    link: String,
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const collectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    images: { type: [imageSchema], default: [] },
  },
  { timestamps: true },
);

const Collection = mongoose.models.Collection || mongoose.model('Collection', collectionSchema);

// En serverless se reutiliza la conexión entre invocaciones.
let connecting = null;
async function connect() {
  if (mongoose.connection.readyState === 1) return;
  connecting ??= mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  try {
    await connecting;
  } catch (err) {
    connecting = null;
    throw err;
  }
}

const plain = (doc) => doc && {
  id: doc._id.toString(),
  name: doc.name,
  createdAt: doc.createdAt?.toISOString?.() ?? doc.createdAt,
  images: doc.images.map((img) => (img.toObject ? img.toObject() : img)),
};

const validId = (id) => mongoose.isValidObjectId(id);

export const mongoStore = {
  name: 'mongodb',

  async list() {
    await connect();
    const docs = await Collection.find().sort({ createdAt: 1 }).lean();
    return docs.map((d) => toSummary(plain(d)));
  },

  async get(id) {
    if (!validId(id)) return null;
    await connect();
    const doc = await Collection.findById(id).lean();
    return doc && toDetail(plain(doc));
  },

  async create(name) {
    await connect();
    const doc = await Collection.create({ name });
    return toDetail(plain(doc));
  },

  async remove(id) {
    if (!validId(id)) return false;
    await connect();
    const res = await Collection.deleteOne({ _id: id });
    return res.deletedCount > 0;
  },

  async addImage(id, photo) {
    if (!validId(id)) return null;
    await connect();
    // Solo agrega si la imagen aún no está en la colección.
    await Collection.updateOne(
      { _id: id, 'images.id': { $ne: photo.id } },
      { $push: { images: { ...photo, addedAt: new Date() } } },
    );
    return this.get(id);
  },

  async removeImage(id, imageId) {
    if (!validId(id)) return null;
    await connect();
    const doc = await Collection.findByIdAndUpdate(
      id,
      { $pull: { images: { id: imageId } } },
      { new: true },
    ).lean();
    return doc && toDetail(plain(doc));
  },
};
