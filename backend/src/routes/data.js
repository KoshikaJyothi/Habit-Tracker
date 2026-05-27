import { Router } from "express";
import { Vault } from "../models/Vault.js";
import { requireAuth, attachUser } from "../middleware/auth.js";
import { getDefaultVault } from "../utils/defaults.js";

const router = Router();

router.use(requireAuth, attachUser);

function vaultToResponse(vault) {
  return {
    habits: vault.habits || [],
    completions: vault.completions || {},
    notes: vault.notes || {},
    settings: {
      theme: vault.settings?.theme || "pastel",
      userName: vault.settings?.userName || vault.userId?.displayName || "Friend",
    },
  };
}

router.get("/", async (req, res, next) => {
  try {
    let vault = await Vault.findOne({ userId: req.userId });
    if (!vault) {
      const defaultVault = getDefaultVault(req.user.displayName);
      vault = await Vault.create({
        userId: req.userId,
        ...defaultVault,
      });
    }
    res.json(vaultToResponse(vault));
  } catch (err) {
    next(err);
  }
});

router.put("/", async (req, res, next) => {
  try {
    const { habits, completions, notes, settings } = req.body;

    if (!Array.isArray(habits)) {
      return res.status(400).json({ error: "habits must be an array." });
    }

    const update = {
      habits,
      completions: completions && typeof completions === "object" ? completions : {},
      notes: notes && typeof notes === "object" ? notes : {},
      settings: {
        theme: settings?.theme || "pastel",
        userName: settings?.userName || req.user.displayName,
      },
    };

    const vault = await Vault.findOneAndUpdate(
      { userId: req.userId },
      { $set: update },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    if (update.settings.userName && update.settings.userName !== req.user.displayName) {
      req.user.displayName = update.settings.userName;
      await req.user.save();
    }

    res.json(vaultToResponse(vault));
  } catch (err) {
    next(err);
  }
});

router.delete("/", async (req, res, next) => {
  try {
    const defaultVault = getDefaultVault(req.user.displayName);
    const vault = await Vault.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          habits: defaultVault.habits,
          completions: {},
          notes: {},
          settings: defaultVault.settings,
        },
      },
      { new: true, upsert: true }
    );
    res.json({ message: "Vault reset.", data: vaultToResponse(vault) });
  } catch (err) {
    next(err);
  }
});

export default router;
