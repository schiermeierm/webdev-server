import { v4 as uuidv4 } from "uuid";
import model from "./model";

// Escape user input before building a RegExp so "?name=a.b" matches literally.
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default function UsersDao() {
  const createUser = async (user) => {
    const created = await model.create({ ...user, _id: uuidv4() });
    const { password, ...rest } = created.toObject();
    return rest;
  };
  const findAllUsers = () => model.find();
  const findUserById = (userId) => model.findById(userId);
  const findUserByUsername = (username) => model.findOne({ username });
  const findUserByCredentials = async (username, password) => {
    const user = await model.findOne({ username }).select("+password");
    if (!user || user.password !== password) return null;
    const { password: _, ...rest } = user.toObject();
    return rest;
  };
  const findUsersByRole = (role) => model.find({ role });
  const findUsersByPartialName = (partialName) => {
    const regex = new RegExp(escapeRegex(partialName), "i");
    return model.find({ $or: [{ firstName: { $regex: regex } }, { lastName: { $regex: regex } }] });
  };
  const updateUser = (userId, user) => {
    const { _id, ...updates } = user;
    return model.updateOne({ _id: userId }, { $set: updates });
  };
  const deleteUser = (userId) => model.deleteOne({ _id: userId });
  return {
    createUser,
    findAllUsers,
    findUserById,
    findUserByUsername,
    findUserByCredentials,
    findUsersByRole,
    findUsersByPartialName,
    updateUser,
    deleteUser,
  };
}
