window.SYNCA_RELEASE = {
    "version":  "v1.84.5",
    "id":  "dd3v.synca",
    "date":  "2026-12-06",
    "gd":  "2.2081",
    "geode":  "5.11.2",
    "download":  {
                     "name":  "dd3v.synca.geode",
                     "url":  "downloads/dd3v.synca.geode?v=v1.84.5",
                     "bytes":  21406468,
                     "sha256":  "a1266c9c5a873033470b64ff55a99e1eb3743884cb96e0c5a18dfee62c7203ac"
                 },
    "source":  {
                   "name":  "synca-source.zip",
                   "url":  "downloads/synca-source.zip?v=v1.84.5",
                   "bytes":  29909009,
                   "sha256":  "7e1b42ca378becd86172567778c725950d7b9715c98fa58e75817b10e5e759e9",
                   "files":  309
               },
    "counts":  {
                   "tabs":  12,
                   "gamemodes":  8,
                   "orbs":  9,
                   "fun":  20,
                   "presets":  4,
                   "slots":  6,
                   "settings":  134,
                   "codeLines":  56000
               },
    "changelog":  [
                      {
                          "version":  "v1.84.3",
                          "bullets":  [
                                          "P2 buffer switch per gamemode (Gamemodes page, next to BUFFER; phone: P2 BUFFER PER GAMEMODE). Off: Player 2\u0027s clicks in that gamemode go to the game raw in 2-player levels, and Player 2 does not count toward the window in dual. All on by default."
                                      ]
                      },
                      {
                          "version":  "v1.84.2",
                          "bullets":  [
                                          "Straight spam is only for blocks and spikes: with none in the next 0.5 s (open space) the hybrid drives, the 2.0 drive does not take over."
                                      ]
                      },
                      {
                          "version":  "v1.84.1",
                          "bullets":  [
                                          "Straight spam works again: the safety gate used a fixed 60% route-confidence bar, which rejected nearly every Fill flip in open space (where the drive itself needs 0%); it now uses the plan\u0027s own bar.",
                                          "The zone owner looks at slopes in the next 0.5 s only (a slope up to 2 s ahead in the Fill horizon handed the straight spam back right after it took over: your clicks were nudged and it gave up)."
                                      ]
                      }
                  ]
};
