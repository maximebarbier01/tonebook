// Généré par tools/build_zoom_catalog.py — ne pas modifier à la main.
// Source : Zoom, MS-70CDR+ Effect Types and Parameters (E_MS-70CDRplus_FX-list.pdf, 2024)
// https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf
export const ZOOM_FAMILIES = ["Modulation", "Delay", "Réverbération", "SFX", "Dynamique", "Filtres et EQ"];
export const ZOOM_CATALOG = [
{
"cat": 0,
"name": "CHORUS",
"page": 3,
"desc": "This effect moves the sound image cyclically left and right.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "CLONE CHORUS",
"page": 3,
"desc": "This analog chorus sound models the Electro-Harmonix SmallClone.",
"params": [
{
"k": "DEPTH",
"range": "1 - 2",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
}
]
},
{
"cat": 0,
"name": "CHORUS ONE",
"page": 3,
"desc": "This models the sound of a BOSS CH-1 Super Chorus.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "OUTPUT",
"range": "MONO, STEREO",
"help": "Sets output to mono or stereo. When stereo, effect sound is output from L channel and MONO, unchanged input sound is output from R channel."
}
]
},
{
"cat": 0,
"name": "GREEN CHORUS",
"page": 3,
"desc": "This is a model of TC Electronics's CORONA CHORUS.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "SPEED",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DRY",
"range": "OFF, ON",
"help": "When ON, the original sound and the effect sound are mixed and output together. When OFF, only the effect sound is output."
}
]
},
{
"cat": 0,
"name": "TRI CHORUS",
"page": 3,
"desc": "This is a model of TC Electronics's CORONA Tri-Chorus.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "SPEED",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DRY",
"range": "OFF, ON",
"help": "When ON, the original sound and the effect sound are mixed and output together. When OFF, only the effect sound is output."
}
]
},
{
"cat": 0,
"name": "ANALOG CHORUS",
"page": 3,
"desc": "This effect simulates an analog chorus.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets modulation speed."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "LO",
"range": "0 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "HI",
"range": "0 - 100",
"help": "Adjusts volume of high frequencies."
},
{
"k": "OUTPUT",
"range": "MONO, STEREO",
"help": "Sets output to mono or stereo. When stereo, effect sound is output from L channel and MONO, unchanged input sound is output from R channel."
}
]
},
{
"cat": 0,
"name": "VINTAGE CHORUS",
"page": 3,
"desc": "This is a simulation of the BOSS CE-1.",
"params": [
{
"k": "COMP",
"range": "0 - 9",
"help": "Sets the sensitivity of the compressor."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "CHORUS FIVE",
"page": 4,
"desc": "This chorus is a model of the BOSS CE-5.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "OUTPUT",
"range": "MONO, STEREO",
"help": "Sets output to mono or stereo. When stereo, effect sound is output from L channel and MONO, unchanged input sound is output from R channel."
},
{
"k": "MIX",
"range": "0 - 120",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "LO",
"range": "0 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "HI",
"range": "0 - 100",
"help": "Adjusts volume of high frequencies."
}
]
},
{
"cat": 0,
"name": "BASS CHORUS",
"page": 4,
"desc": "You can cut the low frequencies of this bass chorus effect sound.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "LOCUT",
"range": "OFF - 800Hz",
"help": "Specifies the low-range cutoff point for the effect sound."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "PRE DLY",
"range": "OFF, ON",
"help": "Turns pre-delay OFF or ON."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "ENSEMBLE CHORUS",
"page": 4,
"desc": "This is a chorus ensemble that features three-dimensional movement.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "BASS ENSEMBLE CHORUS",
"page": 4,
"desc": "This bass chorus ensemble features a sense of three-dimensional movement.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "STEREO CHORUS",
"page": 4,
"desc": "This is a stereo chorus with a clear tone.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "BEND CHORUS",
"page": 4,
"desc": "This effect provides pitch bending that uses the input signal as trigger and processes each note separately.",
"params": [
{
"k": "MODE",
"range": "UP, DOWN",
"help": "Sets direction of pitch bend."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "TIME",
"range": "0 - 50",
"help": "Sets time before effect starts."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
}
]
},
{
"cat": 0,
"name": "SILKY CHORUS",
"page": 5,
"desc": "This chorus effect combines 2 bands of detuning and chorus for precise control.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "CHO MIX",
"range": "0 - 100",
"help": "Adjusts the amount of chorus in the mix."
},
{
"k": "LO-PIT",
"range": "-25 - 25",
"help": "Adjusts the amount of pitch modulation for the low-frequency detuning."
},
{
"k": "HI-PIT",
"range": "-25 - 25",
"help": "Adjusts the amount of pitch modulation for the high-frequency detuning."
},
{
"k": "LO MIX",
"range": "0 - 100",
"help": "Adjusts the amount of low-frequency detuning in the mix."
},
{
"k": "HI MIX",
"range": "0 - 100",
"help": "Adjusts the amount of high-frequency detuning in the mix."
},
{
"k": "PRE DLY",
"range": "0 - 50",
"help": "Sets pre-delay time of effect sound."
}
]
},
{
"cat": 0,
"name": "MIRAGE CHORUS",
"page": 5,
"desc": "This chorus shimmers like a mirage.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "PRE DLY",
"range": "1 - 20",
"help": "Sets pre-delay time of effect sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "DETUNE",
"page": 5,
"desc": "By mixing an effect sound that is slightly pitch-shifted with the original sound, this effect type has a chorus effect without much sense of modulation.",
"params": [
{
"k": "CENT",
"range": "-25 - 25",
"help": "Adjusts the detuning in cents, which are fine increments of 1/100-semitone."
},
{
"k": "PRE DLY",
"range": "0 - 50",
"help": "Sets the pre-delay time of the effect sound."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "BASS DETUNE",
"page": 5,
"desc": "By mixing a small amount of the pitch-shifted effect sound with the original sound, a natural bass chorus effect is achieved.",
"params": [
{
"k": "CENT",
"range": "-50 - 50",
"help": "Adjusts the detuning in cents, which are fine increments of 1/100-semitone."
},
{
"k": "PRE DLY",
"range": "0 - 50",
"help": "Sets the pre-delay time of the effect sound."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "LOCUT",
"range": "OFF - 800Hz",
"help": "Sets the cut frequency in the low range of the effect sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "TREMOLO",
"page": 5,
"desc": "This effect varies the volume at a regular rate.",
"params": [
{
"k": "WAVE",
"range": "UP 0 - TRI 9",
"help": "Sets the modulation waveform."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "ORANGE TREMOLO",
"page": 5,
"desc": "This effect varies the volume at a regular rate.",
"params": [
{
"k": "WAVE",
"range": "TRI, TUBE, SQR",
"help": "Sets the modulation waveform."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "DUO TREMOLO",
"page": 6,
"desc": "This effect combines two tremolos.",
"params": [
{
"k": "WAVE A",
"range": "UP 0 - TRI 9",
"help": "Sets the modulation waveform of Wave A."
},
{
"k": "WAVE B",
"range": "UP 0 - TRI 9",
"help": "Sets the modulation waveform of Wave B."
},
{
"k": "DEPTH A",
"range": "0 - 100",
"help": "Adjusts depth of Wave A modulation."
},
{
"k": "DEPTH B",
"range": "0 - 100",
"help": "Adjusts depth of Wave B modulation."
},
{
"k": "RATE A",
"range": "0 - 50",
"help": "Adjusts speed of Wave A modulation."
},
{
"k": "RATE B",
"range": "0 - 50",
"help": "Adjusts speed of Wave B modulation."
},
{
"k": "LINK",
"range": "SERI, PARA, STR",
"help": "Sets how the two tremolos are connected."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "PHASER",
"page": 6,
"desc": "This effect adds a phasing variation to the sound.",
"params": [
{
"k": "COLOR",
"range": "4 STG, 8 STG, INV 4, INV 8",
"help": "Sets the tone of the effect type."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "0 - 100",
"help": "Sets effect resonance."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "STONE PHASER",
"page": 6,
"desc": "This phaser sound models the Electro-Harmonix SmallStone.",
"params": [
{
"k": "COLOR",
"range": "1 - 2",
"help": "Sets the sound color."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "0 - 100",
"help": "Sets effect resonance."
}
]
},
{
"cat": 0,
"name": "WARP PHASER",
"page": 6,
"desc": "This phaser has a one way effect.",
"params": [
{
"k": "MODE",
"range": "GO, BACK",
"help": "Sets direction of warping."
},
{
"k": "SPEED",
"range": "1 - 50",
"help": "Sets modulation speed."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "DUO PHASER",
"page": 6,
"desc": "This effect combines two phasers.",
"params": [
{
"k": "DEPTH A",
"range": "1 - 100",
"help": "Sets the depth of LFO A modulation."
},
{
"k": "RATE A",
"range": "1 - 50",
"help": "Sets the speed of LFO A modulation."
},
{
"k": "RESO A",
"range": "0 - 10",
"help": "Sets the resonance of LFO A modulation."
},
{
"k": "LINK",
"range": "SERIAL, PARALLEL, STEREO",
"help": "Sets how 2 phasers are connected."
},
{
"k": "DEPTH B",
"range": "1 - 100",
"help": "Sets the depth of LFO B modulation."
},
{
"k": "RATE B",
"range": "1 - 50, SYNCA, RVRSA",
"help": "Sets the speed of LFO B modulation."
},
{
"k": "RESO B",
"range": "0 - 10",
"help": "Sets the resonance of LFO B modulation."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "THE VIBE",
"page": 6,
"desc": "This vibe sound features unique undulations.",
"params": [
{
"k": "SPEED",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "MODE",
"range": "VIBRT, CHORS",
"help": "Sets effect to vibrato or chorus."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "WAVE",
"range": "0 - 100",
"help": "Adjusts modulation waveform."
},
{
"k": "BIAS",
"range": "0 - 100",
"help": "Adjusts bias of waveform modulation."
}
]
},
{
"cat": 0,
"name": "FLANGER",
"page": 7,
"desc": "This is a jet sound like an A/DA Flanger.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 50",
"help": "Sets pre-delay time of effect sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "-10 - 10",
"help": "Adjusts the intensity of the modulation resonance."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "BASS FLANGER",
"page": 7,
"desc": "Modeled after the A/DA Flanger, this effect has an added parameter that allows you to adjust the volume balance between the original and effected sounds.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 50",
"help": "Sets pre-delay time of effect sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "-10 - 10",
"help": "Adjusts the intensity of the modulation resonance."
},
{
"k": "LOCUT",
"range": "OFF - 800Hz",
"help": "Sets the cut-off frequency in the low range of the effect sound."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "VINTAGE FLANGER",
"page": 7,
"desc": "This analog flanger sound is similar to an MXR M-117R.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 50",
"help": "Sets pre-delay time of effect sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "-10 - 10",
"help": "Sets effect resonance."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
}
]
},
{
"cat": 0,
"name": "BASS VINTAGE FLANGER",
"page": 7,
"desc": "This analog flanger sound is similar to an MXR M-117R. A parameter has been added to cut low frequencies from the effect sound.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "-10 - 10",
"help": "Sets effect resonance."
},
{
"k": "LOCUT",
"range": "OFF - 800Hz",
"help": "Sets the cut-off frequency in the low range of the effect sound."
}
]
},
{
"cat": 0,
"name": "BF FLANGER 2",
"page": 7,
"desc": "This models a BOSS BF-2 Flanger.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 100",
"help": "Sets pre-delay time of effect sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "0 - 100",
"help": "Adjusts the intensity of the modulation resonance."
}
]
},
{
"cat": 0,
"name": "KICK FLANGER",
"page": 7,
"desc": "This flanger is controlled using the foot switch.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 100",
"help": "Sets pre-delay time of effect sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "0 - 100",
"help": "Sets the foot switch function."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Sets effect resonance."
},
{
"k": "RESET-F",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "ON/OFF",
"range": "LATCH, UNLATCH",
"help": "Adjusts the LFO reset frequency."
}
]
},
{
"cat": 0,
"name": "DYNAMIC FLANGER",
"page": 8,
"desc": "The volume of the effect sound changes according to the input signal level with this dynamic flanger.",
"params": [
{
"k": "SENSE",
"range": "-10 - 10",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "-10 - 10",
"help": "Adjusts the intensity of the modulation resonance."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "VIBRATO",
"page": 8,
"desc": "This effect automatically adds vibrato.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "SWELL VIBRATO",
"page": 8,
"desc": "This effect modulates the pitch after picking.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "SPEED",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "RISE",
"range": "0 - 100",
"help": "Sets the time before the effect begins to modulate the pitch."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "OCTAVER",
"page": 8,
"desc": "This effect adds sound one octave and two octaves below the original sound.",
"params": [
{
"k": "OCT1",
"range": "0 - 100",
"help": "Adjusts the level of the sound one octave below the effect sound."
},
{
"k": "OCT2",
"range": "0 - 100",
"help": "Adjusts the level of the sound two octaves below the effect sound."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjusts the volume of the unaffected sound."
},
{
"k": "CHARA",
"range": "0 - 100",
"help": "Adjusts effect character."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "BASS OCTAVER",
"page": 8,
"desc": "This effect adds sound one octave below the original sound.",
"params": [
{
"k": "OCT",
"range": "0 - 100",
"help": "Adjusts the level of the one-octave lower sound component."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjusts the volume of the unaffected sound."
},
{
"k": "LO",
"range": "0 - 10",
"help": "Adjusts volume of low frequencies."
},
{
"k": "MID",
"range": "0 - 10",
"help": "Adjusts volume of middle frequencies."
},
{
"k": "HI",
"range": "0 - 10",
"help": "Adjusts volume of high frequencies."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "BASS ANALOG OCTAVER",
"page": 8,
"desc": "This simulates an analog octaver. Modulation can be applied to the octave below, adding depth to the sound.",
"params": [
{
"k": "OCT1",
"range": "0 - 100",
"help": "Adjusts the level of the sound one octave below the effect sound."
},
{
"k": "OCT2",
"range": "0 - 100",
"help": "Adjusts the level of the sound two octaves below the effect sound."
},
{
"k": "MOD",
"range": "0 - 100",
"help": "Sets how much the octave below sound is modulated."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjusts the volume of the unaffected sound."
}
]
},
{
"cat": 0,
"name": "POLYPHONIC OCTAVER",
"page": 8,
"desc": "This octaver supports chord playing.",
"params": [
{
"k": "LO",
"range": "0 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "HI",
"range": "0 - 100",
"help": "Adjusts volume of high frequencies."
},
{
"k": "WET",
"range": "0 - 100",
"help": "Adjust the amount of the effect sound in the mix."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjust the amount of the original sound in the mix."
}
]
},
{
"cat": 0,
"name": "HARMONY PITCH SHIFTER",
"page": 9,
"desc": "This intelligent pitch shifter outputs the effect sound with the pitch shifted according to scale and key settings.",
"params": [
{
"k": "SCALE",
"range": "-6 - 6",
"help": "Sets the pitch of the pitch-shifted sound added to the original sound. ( See Table 1 )"
},
{
"k": "KEY",
"range": "C, C#, D, D#, E, F, F#, G, G#, A, A#, B",
"help": "Sets the tonic (root) of the scale used for pitch shifting."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "POLYPHONIC PITCH SHIFTER",
"page": 9,
"desc": "This pitch shifter supports chord playing.",
"params": [
{
"k": "SHIFT",
"range": "-24 - 24",
"help": "Adjusts the pitch shift amount in semitones."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "WET",
"range": "0 - 100",
"help": "Adjust the amount of the effect sound in the mix."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjust the amount of the original sound in the mix."
}
]
},
{
"cat": 0,
"name": "GEMINOS DOUBLER",
"page": 9,
"desc": "This effect allows you to obtain doubling tracking in real time.",
"params": [
{
"k": "TIGHT",
"range": "0 - 100",
"help": "Adjusts the tightness of the doubling track king."
},
{
"k": "MODE",
"range": "MN-3, MN-2, MN-1, ST-1, ST-2, ST-3",
"help": "Select Stereo / Mono and select the number of tracks."
},
{
"k": "WET",
"range": "0 - 100",
"help": "Adjust the amount of the effect sound in the mix."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "ust the amount of the original sound in the mix."
}
]
},
{
"cat": 0,
"name": "RING MODULATOR",
"page": 9,
"desc": "This effect produces a metallic ringing sound. Adjusting the \"Freq\" parameter results in a drastic change of sound character.",
"params": [
{
"k": "FREQ",
"range": "1 - 50",
"help": "Sets the frequency of the modulation."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 0,
"name": "SLICER",
"page": 9,
"desc": "This effect creates a rhythmical sound by continuously slicing the input.",
"params": [
{
"k": "PTTRN",
"range": "1 - 20",
"help": "Sets effect pattern."
},
{
"k": "SPEED",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "THRSH",
"range": "0 - 50",
"help": "Adjusts effect threshold."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 1,
"name": "DELAY",
"page": 10,
"desc": "This long delay has a maximum length of 4000 mS.",
"params": [
{
"k": "TIME",
"range": "1 - 4000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "HIDMP",
"range": "0 - 10",
"help": "Adjusts the treble attenuation of the delay sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "ANALOG DELAY",
"page": 10,
"desc": "This analog delay simulation has a long delay with a maximum length of 4000 mS.",
"params": [
{
"k": "TIME",
"range": "1 - 4000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "HIDMP",
"range": "0 - 10",
"help": "Adjusts the treble attenuation of the delay sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "P-P",
"range": "MONO, P-P",
"help": "Sets delay output to mono or ping-pong."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "TAPE ECHO",
"page": 10,
"desc": "This effect simulates a tape echo. Changing the \"Time\" parameter changes the pitch of the echoes.",
"params": [
{
"k": "TIME",
"range": "1 - 2000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "HIDMP",
"range": "0 - 10",
"help": "Adjusts the treble attenuation of the delay sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "TAPE ECHO 3",
"page": 10,
"desc": "This tape echo effect models the Maestro Echoplex EP-3.",
"params": [
{
"k": "TIME",
"range": "10 - 2900",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "GAIN",
"range": "0 - 100",
"help": "Adjusts the gain."
},
{
"k": "HI",
"range": "0 - 100",
"help": "Adjusts volume of high frequencies."
},
{
"k": "LO",
"range": "0 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "P-AMP",
"range": "OFF, ON",
"help": "Sets whether the TapeEcho3 preamp affects the tone when the echo effect is off. When OFF, the input sound is output without being changed. When ON, the preamp affects the tone."
}
]
},
{
"cat": 1,
"name": "AC TAPE ECHO",
"page": 11,
"desc": "This tape echo sound has been tailored for acoustic instruments.",
"params": [
{
"k": "TIME",
"range": "1 - 1000",
"help": "Set the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjust the amount of effect sound mixed with the original sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, the effect sound is sustained even if the effect itself is turned off. When OFF, the effect sound also stops when the effect is turned off."
}
]
},
{
"cat": 1,
"name": "DUAL DELAY",
"page": 11,
"desc": "This effect combines 2 delays and is based on the Eventide TimeFactor DigitalDelay.",
"params": [
{
"k": "TIMEA",
"range": "0 - 1490",
"help": "Adjusts the delay time of Delay A."
},
{
"k": "TIMEB",
"range": "0 - 1490",
"help": "Adjusts the delay time of Delay B."
},
{
"k": "MODE",
"range": "TIME, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "REP A",
"range": "0 - 110",
"help": "Adjusts the number of Delay A repeats."
},
{
"k": "REP B",
"range": "0 - 110",
"help": "Adjusts the number of Delay B repeats."
},
{
"k": "DLYMX",
"range": "0 - 100",
"help": "Adjust the mix of the Delay A and B effect sounds."
},
{
"k": "FLTR",
"range": "-100 - 100",
"help": "Adjusts the tone."
},
{
"k": "DEPTH",
"range": "MN-0 - ST-50",
"help": "Sets the depth of the modulation. Also sets the output to mono (M0.M50) or stereo (S0.S50)."
},
{
"k": "SPEED",
"range": "0 - 50",
"help": "Sets modulation speed."
}
]
},
{
"cat": 1,
"name": "MULTI TAP DELAY",
"page": 11,
"desc": "This effect produces several delay sounds with different delay times.",
"params": [
{
"k": "TIME",
"range": "1 - 3000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the Long, tempo."
},
{
"k": "PTTRN",
"range": "1 - 8",
"help": "Sets the tap pattern, which varies from rhythmical to random patterns."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "SOFT ECHO",
"page": 11,
"desc": "This echo has a soft tone. This echo effect allows the use of modulation.",
"params": [
{
"k": "MOD",
"range": "OFF, ON",
"help": "Turns modulation ON or OFF."
},
{
"k": "TIME",
"range": "19 - 581",
"help": "Sets the delay time."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "WIDTH",
"range": "0 - 50",
"help": "Adjusts the width of the modulation."
},
{
"k": "SPEED",
"range": "0 - 50",
"help": "Sets modulation speed."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "SMOOTH DELAY",
"page": 12,
"desc": "This wide delay is modeled on the BOSS DD-20 in mode. Sets the delay time.",
"params": [
{
"k": "TIME",
"range": "1 - 3000",
"help": "When Sync is chosen, the delay time is synchronized to the tempo."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the Long, tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "SLAP BACK DELAY",
"page": 12,
"desc": "This delay features a short delay time that is good for muted rhythm playing and rockabilly. Sets the delay time.",
"params": [
{
"k": "TIME",
"range": "1 - 300, SYNC",
"help": "When Sync is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "SUBDV",
"range": "♩, P-P",
"help": "Set the note length of the delay sound. ♩ , P-P When P-P is chosen, L/R channels output delays in quarter/dotted eighth notes respectively."
},
{
"k": "OUTPUT",
"range": "MONO, STEREO",
"help": "Sets output to mono or stereo."
},
{
"k": "DRY",
"range": "OFF, ON",
"help": "When ON, the original sound and the effect sound are mixed and output together. When OFF, only the effect sound is output."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "STOMP DELAY",
"page": 12,
"desc": "By turning the repeat up on this stomp-style delay, you can make it self-oscillate.",
"params": [
{
"k": "TIME",
"range": "1 - 600",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "TIME, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 120",
"help": "Adjusts amount of effect sound mixed with original sound."
},
{
"k": "OUTPUT",
"range": "MONO, STEREO",
"help": "Sets output to mono or stereo. When stereo, effect sound is output from L channel and MONO, unchanged input sound is output from R channel."
},
{
"k": "HI-DMP",
"range": "0 - 10",
"help": "Adjusts the treble attenuation of the delay sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "STEREO DELAY",
"page": 12,
"desc": "This stereo delay allows the left and right delay times to be set separately.",
"params": [
{
"k": "TIME L",
"range": "1 - 2000",
"help": "Adjusts delay time of left channel delay."
},
{
"k": "TIME R",
"range": "1 - 2000",
"help": "Adjusts delay time of right channel delay."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "REP L",
"range": "0 - 100",
"help": "Adjusts the number of left channel delay repeats."
},
{
"k": "REP R",
"range": "0 - 100",
"help": "Adjusts the number of right channel delay repeats."
},
{
"k": "VOL L",
"range": "0 - 100",
"help": "Adjusts the volume of left channel."
},
{
"k": "VOL R",
"range": "0 - 100",
"help": "Adjusts the volume of right channel."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "PING PONG DELAY",
"page": 13,
"desc": "This delay outputs the delay sound alternately left and right.",
"params": [
{
"k": "TIME",
"range": "1 - 4000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
}
]
},
{
"cat": 1,
"name": "REVERSE DELAY",
"page": 13,
"desc": "This reverse delay is a long delay with a maximum length of 2000 mS.",
"params": [
{
"k": "TIME",
"range": "10 - 2000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "HIDMP",
"range": "0 - 10",
"help": "Adjusts the treble attenuation of the delay sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "MODULATION DELAY",
"page": 13,
"desc": "This delay effect allows the use of modulation.",
"params": [
{
"k": "TIME",
"range": "1 - 2000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "MODULATION DELAY 2",
"page": 13,
"desc": "You can adjust the depth of this modulation delay effect.",
"params": [
{
"k": "TIME",
"range": "1 - 2000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Adjust the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "FILTER DELAY",
"page": 14,
"desc": "This effect filters a delayed sound.",
"params": [
{
"k": "TIME",
"range": "1 - 2000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Adjusts the intensity of the modulation resonance."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "FILTER PING PONG DELAY",
"page": 14,
"desc": "This effect combines a filter with delay like the FilterPong preset of the Eventide TimeFactor.",
"params": [
{
"k": "TIME A",
"range": "0 - 1900",
"help": "Sets the delay time for Delay A."
},
{
"k": "TIME B",
"range": "0 - 1900",
"help": "Adjusts the delay time of Delay B."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 110",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DLY MIX",
"range": "0 - 100",
"help": "Adjusts the mix of Delay A and Delay B effect sounds."
},
{
"k": "SLUR",
"range": "0 - 10",
"help": "Softens the attack of the repeat sound."
},
{
"k": "FILTER",
"range": "0 - 100",
"help": "Adjusts the amount the filter is applied."
},
{
"k": "DEPTH",
"range": "M-0 - S-10",
"help": "Adjusts the modulation depth. Also sets the output to mono (M-0–10) or stereo (S-0–10)."
},
{
"k": "WAVE",
"range": "SN1 - SQ16",
"help": "Sets the modulation wave type and speed of modulation."
}
]
},
{
"cat": 1,
"name": "LO-FI DELAY",
"page": 14,
"desc": "This delay, which is like the Strymon TimeLine LO-FI setting, reduces the audio quality of the effect using bit depth and sample rate parameters.",
"params": [
{
"k": "TIME",
"range": "2 - 1900",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "SAMPLE",
"range": "1/128 - 1/1",
"help": "Sets sampling rate."
},
{
"k": "BIT",
"range": "4 - 32",
"help": "Sets bit depth."
},
{
"k": "BLEND",
"range": "0 - 100",
"help": "Adjusts the balance between the original sound and the lo-fi sound."
},
{
"k": "DAMP",
"range": "0 - 10",
"help": "Adjusts how the repaet sound decays."
},
{
"k": "FILTER",
"range": "OFF - 8",
"help": "Sets the character of the filter applied to the effect sound."
},
{
"k": "VINYL",
"range": "OFF - S:9",
"help": "Adds noise that occurs randomly. With D:1-D:9, the noise occurs in time with the delay output."
}
]
},
{
"cat": 1,
"name": "PITCH DELAY",
"page": 15,
"desc": "This effect applies pitch shift to a delayed sound.",
"params": [
{
"k": "PITCH",
"range": "-12 - 12",
"help": "Sets volume of pitch shift applied to delayed sound."
},
{
"k": "TIME",
"range": "1 - 2000",
"help": "Sets the delay time."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "TREMOLO DELAY",
"page": 15,
"desc": "This effect combines a delay sound with tremolo like the Strymon TimeLine setting.",
"params": [
{
"k": "TIME",
"range": "60 - 1900",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "WAVE",
"range": "TRI, SQR, SINE, SAWUP, SAWDN",
"help": "Selects the tremolo modulation waveform."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "SPEED",
"range": "1/32 - 32/1",
"help": "Sets modulation speed."
},
{
"k": "DAMP",
"range": "0 - 10",
"help": "Adjusts how the repeat sound decays."
},
{
"k": "HPF",
"range": "OFF - 900",
"help": "Adjusts the maximum range of the frequencies in the effect sound."
},
{
"k": "GRIT",
"range": "0 - 10",
"help": "Adjusts the distortion of the effect sound."
}
]
},
{
"cat": 1,
"name": "PHASE DELAY",
"page": 15,
"desc": "This effect applies a phaser to a delayed sound.",
"params": [
{
"k": "TIME",
"range": "1 - 2000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "COLOR",
"range": "4 SIG - INV 8",
"help": "Sets the tone of the effect type."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "0 - 100",
"help": "Sets effect resonance."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "DRIVE ECHO",
"page": 16,
"desc": "This echo effect is inspired by Maestro Echoplex EP-1 and can add drive to the sound.",
"params": [
{
"k": "TIME",
"range": "20 - 1990",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DRIVE",
"range": "0 - 100",
"help": "Adjusts the amount of distortion."
},
{
"k": "WOW",
"range": "0 - 100",
"help": "Adjusts the wow and flutter effect."
},
{
"k": "DRY",
"range": "DRIVE, THRU",
"help": "Sets whether the DriveEcho parameter affects the tone of the dry signal. Set to DRIVE, the setting affects the \"dry\" sound. Set to THRU, the dry sound is output without being DRIVE, changed."
},
{
"k": "OUTPUT",
"range": "MONO, STEREO",
"help": "Sets output to mono or stereo."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. The dry sound also continues to have the same tone as when the effect was on. When OFF, effect sound stops right when OFF, ON effect is turned off."
}
]
},
{
"cat": 1,
"name": "AUTO PAN DELAY",
"page": 16,
"desc": "This combines auto pan and delay to create the effect of the stereo image moving cyclically.",
"params": [
{
"k": "TIME",
"range": "1 - 1500",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "LINK",
"range": "PAN-DLY, DLY-PAN",
"help": "Sets the order that the auto pan and delay are connected."
},
{
"k": "CYCLE",
"range": "1/4 - 50",
"help": "Sets the speed of the sound movement."
},
{
"k": "WIDTH",
"range": "L50 - R50",
"help": "Sets the width of the sound movement."
},
{
"k": "DEPTH",
"range": "0 - 10",
"help": "Sets the depth of the sound movement."
},
{
"k": "CLIP",
"range": "0 - 10",
"help": "Adjusts the amount of waveform clipping."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 1,
"name": "SLOW ATTACK DELAY",
"page": 16,
"desc": "This effect combines slow attack and delay.",
"params": [
{
"k": "SWELL",
"range": "1 - 50",
"help": "Adjusts the attack time."
},
{
"k": "TIME",
"range": "1 - 1900",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "OUTPUT",
"range": "MONO, STEREO",
"help": "Sets how the effect is applied. Set to for a mono chorus effect. Set to for a stereo vibrato effect."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "DYNAMIC DELAY",
"page": 17,
"desc": "This dynamic delay adjusts the volume of the effect sound according to the input signal level.",
"params": [
{
"k": "TIME",
"range": "1 - 2000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "SENSE",
"range": "-10 - 10",
"help": "Adjusts the effect sensitivity."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "ICE DELAY",
"page": 17,
"desc": "This effect combines pitch shifting and delay.",
"params": [
{
"k": "INTVL",
"range": "-OCT - 2 OCT",
"help": "Sets the pitch modulation amount for the audio slices."
},
{
"k": "TIME",
"range": "60 - 1300",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "BLEND",
"range": "0 - 20",
"help": "Adjusts the balance between the dry and ICE signals."
},
{
"k": "SMEAR",
"range": "OFF - 20",
"help": "Adjusts the amount that the attack of the repeat sound is softened."
},
{
"k": "DAMP",
"range": "0 - 10",
"help": "Adjusts how the repeat sound decays."
},
{
"k": "HPF",
"range": "OFF - 900",
"help": "Adjusts the maximum range of the frequencies in the effect sound."
},
{
"k": "SLICE",
"range": "SHORT, LONG",
"help": "Adjusts the length of the slices."
}
]
},
{
"cat": 1,
"name": "HOLD DELAY",
"page": 17,
"desc": "This hold delay effect is controlled using the foot switch. When you press the foot switch, the effect turns on, and when you release it, the effect sound is held.",
"params": [
{
"k": "TIME",
"range": "1 - 4000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "HI-DMP",
"range": "0 - 10",
"help": "Adjusts the treble attenuation of the delay sound."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "P-P",
"range": "MONO, P-P",
"help": "Sets delay output to mono or Ping Pong."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 1,
"name": "TRIGGER HOLD DELAY",
"page": 17,
"desc": "This delay samples and holds using picking as the trigger.",
"params": [
{
"k": "TIME",
"range": "10 - 1000",
"help": "Sets the delay time."
},
{
"k": "MODE",
"range": "Short, Long, Tempo",
"help": "Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo."
},
{
"k": "DUTY",
"range": "25 - 100",
"help": "Sets the time that the sample-andhold sound is produced."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "SENSE",
"range": "0 - 30",
"help": "Adjusts the effect sensitivity."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "ROOM REVERB",
"page": 18,
"desc": "This reverb effect simulates the acoustics of a room.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "1 - 30",
"help": "Sets the duration of the reverberations."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "BRIGHT ROOM REVERB",
"page": 18,
"desc": "This room reverb simulation can provide bright reverberations.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "1 - 30",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
}
]
},
{
"cat": 2,
"name": "TILED ROOM REVERB",
"page": 18,
"desc": "This reverb effect simulates the acoustics of a tiled room.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "1 - 30",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "SPRING REVERB",
"page": 18,
"desc": "This reverb effect simulates a spring reverb.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "1 - 30",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "SPRING REVERB 63",
"page": 18,
"desc": "This spring reverb sound is modeled on a '63 Fender Reverb.",
"params": [
{
"k": "DWELL",
"range": "0 - 100",
"help": "Adjusts the amount of level that input to reverb."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the mix of volume the effect sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 2,
"name": "FD SPRING REVERB",
"page": 18,
"desc": "This simulates the spring reverb of the '65 Fender Twin Reverb.",
"params": [
{
"k": "COLOR",
"range": "0 - 1",
"help": "Sets the tone of the effect type."
},
{
"k": "LO",
"range": "0 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "HI",
"range": "0 - 100",
"help": "Adjusts volume of high frequencies."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
}
]
},
{
"cat": 2,
"name": "PLATE REVERB",
"page": 19,
"desc": "This simulates a plate reverb.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 200",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "COLOR",
"range": "0 - 100",
"help": "Adjusts the reverb time of the low frequencies."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "LODMP",
"range": "0 - 100",
"help": "Adjusts low frequency damping in reverb sound."
},
{
"k": "HIDMP",
"range": "0 - 100",
"help": "Adjusts high frequency damping in reverb sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "HALL REVERB",
"page": 19,
"desc": "This simulates a plate reverb.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "1 - 30",
"help": "Sets the duration of the reverberations."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "BRIGHT HALL REVERB",
"page": 19,
"desc": "This hall reverb simulation can provide bright reverberations.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "1 - 30",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
}
]
},
{
"cat": 2,
"name": "HD HALL REVERB",
"page": 19,
"desc": "This is a dense hall reverb.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 200",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
},
{
"k": "LODMP",
"range": "0 - 100",
"help": "Adjusts low frequency damping in reverb sound."
},
{
"k": "HIDMP",
"range": "0 - 100",
"help": "Adjusts high frequency damping in reverb sound."
}
]
},
{
"cat": 2,
"name": "CHURCH REVERB",
"page": 19,
"desc": "This effect simulates the reverberations of a church.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 200",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "HIDMP",
"range": "0 - 100",
"help": "Adjusts high frequency damping in reverb sound."
},
{
"k": "DRY",
"range": "OFF, ON",
"help": "When ON, the original sound and the effect sound are mixed and output together. When OFF, only the effect sound is output."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. The dry sound also continues to have the same tone as when the effect was on."
}
]
},
{
"cat": 2,
"name": "ARENA REVERB",
"page": 20,
"desc": "This reverb effect simulates the acoustics of a large enclosure such as a sports arena.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "1 - 30",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "AMBIENCE REVERB",
"page": 20,
"desc": "This effect adds a natural ambience (air) to the sound.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 200",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DRY",
"range": "OFF, ON",
"help": "When ON, the original sound and the effect sound are mixed and output together. When OFF, only the effect sound is output."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. The dry sound also continues to have the same tone as when the effect was on. When OFF, effect sound stops right when OFF, ON effect is turned off."
}
]
},
{
"cat": 2,
"name": "CHAMBER REVERB",
"page": 20,
"desc": "This effect simulates the reverberations of a chamber-sized room.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 200",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "AIR REVERB",
"page": 20,
"desc": "This effect reproduces the ambience of a room, to create spatial depth.",
"params": [
{
"k": "SIZE",
"range": "1 - 100",
"help": "Sets the size of the space."
},
{
"k": "REFLECT",
"range": "0 - 10",
"help": "Adjusts the amount of reflection from the wall."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "EARLY REFLECTION REVERB",
"page": 20,
"desc": "This effect reproduces only the early reflections of reverb.",
"params": [
{
"k": "DECAY",
"range": "1 - 30",
"help": "Adjusts the duration of the reverb."
},
{
"k": "SHAPE",
"range": "-10 - 10",
"help": "Adjusts the effect envelope."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "SLAP BACK REVERB",
"page": 21,
"desc": "This reverb creates a repeating echo effect.",
"params": [
{
"k": "DECAY",
"range": "1 - 30",
"help": "Sets the duration of the reverberations."
},
{
"k": "TIME",
"range": "1 - 1000",
"help": "Sets the delay time."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "D-R BAL",
"range": "0 - 100",
"help": "Sets the ratio of delay and reverb."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "GATE REVERB",
"page": 21,
"desc": "This unique reverb is good for percussive playing.",
"params": [
{
"k": "COLOR",
"range": "1 - 5",
"help": "Sets the sound color."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, the original sound and the effect sound are mixed and output together. When OFF, only the effect sound is output."
}
]
},
{
"cat": 2,
"name": "HOLD REVERB",
"page": 21,
"desc": "This hold reverb effect is controlled using the foot switch. When you press the foot switch, the effect turns on, and when you release it, the effect sound is held.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 200",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
},
{
"k": "COLOR",
"range": "0 - 100",
"help": "Adjusts the reverb time of the low frequencies."
},
{
"k": "LO-DMP",
"range": "0 - 100",
"help": "Adjusts low frequency damping in reverb sound."
},
{
"k": "HI-DMP",
"range": "0 - 100",
"help": "Adjusts high frequency damping in reverb sound."
}
]
},
{
"cat": 2,
"name": "SPACE HOLE REVERB",
"page": 21,
"desc": "This effect combines delay and reverb.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 1000",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "-100 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "REPEAT",
"range": "0 - 100",
"help": "Adjusts the number of repeats."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "SPEED",
"range": "0 - 100",
"help": "Sets the speed of the modulation."
},
{
"k": "LOW",
"range": "-100 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "HIGH",
"range": "-100 - 100",
"help": "Adjusts volume of high frequencies."
},
{
"k": "SIZE",
"range": "0 - 100",
"help": "Adjusts the size of the reverb space."
}
]
},
{
"cat": 2,
"name": "PARTICLE REVERB",
"page": 21,
"desc": "This is a unique complex reverb.",
"params": [
{
"k": "MODE",
"range": "STABLE, CRITICAL, HAZARD",
"help": "Sets how the reverb sound changes."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "GAIN",
"range": "0 - 100",
"help": "Adjusts the output gain of the reverb sound."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "MONO",
"range": "OFF, ON",
"help": "When OFF, the effect sound is output in stereo. When ON, the effect sound is output as a mono mix."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "MODULATION REVERB",
"page": 22,
"desc": "This reverb generates fluctuating echoes.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "1 - 30",
"help": "Adjusts the duration of the reverb."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "LO-FI REVERB",
"page": 22,
"desc": "This rough in-your-face reverb is modeled on the setting of the TC Electronic HALL OF FAME.",
"params": [
{
"k": "PRE DLY",
"range": "SHORT, LONG",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the volume of the effect."
},
{
"k": "DRY",
"range": "OFF, ON",
"help": "When ON, the original sound and the effect sound are mixed and output together. When OFF, only the effect sound is output."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. The dry sound also continues to have the same tone as when the effect was on. When OFF, effect sound stops right when OFF, ON effect is turned off."
}
]
},
{
"cat": 2,
"name": "CAVE REVERB",
"page": 22,
"desc": "This effect simulates the reverberations of a cave.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 200",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "REVERSE REVERB",
"page": 22,
"desc": "This effect, which is modeled on the DigiTech RV-7 (Lexicon) Reverse setting, sounds like reverb in reverse.",
"params": [
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "DRY",
"range": "OFF, ON",
"help": "When ON, the original sound and the effect sound are mixed and output together. When OFF, only the effect sound is output."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "ECHO REVERB",
"page": 22,
"desc": "This effect can generate gorgeous echoes.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 200",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "OUTPUT",
"range": "MONO, STEREO",
"help": "Sets output to mono or stereo."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. The dry sound also continues to have the same tone as when the effect was on. When OFF, effect sound stops right when OFF, ON effect is turned off."
}
]
},
{
"cat": 2,
"name": "TREMOLO REVERB",
"page": 23,
"desc": "This effect combines tremolo with just the reverb sound like the Eventide Space TremoloVerb.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 500",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "SIZE",
"range": "0 - 100",
"help": "Adjusts the size of the reverb space."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "WAVE",
"range": "SINE, TRI, PEAK, RNDM, RAMP, SQR",
"help": "Sets the modulation waveform."
},
{
"k": "DEPTH",
"range": "MN0 - ST99",
"help": "Sets the depth of modulation. Also sets whether the modulation is mono (MN0–99) or stereo (ST0–99) ."
},
{
"k": "RATE",
"range": "1.0 - 20.0",
"help": "Sets modulation speed."
},
{
"k": "LO",
"range": "-100 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "HI",
"range": "-100 - 100",
"help": "Adjusts volume of high frequencies."
}
]
},
{
"cat": 2,
"name": "HOLY REVERB",
"page": 23,
"desc": "This effect combines reverb and flanger in a model of an Electro-Harmonix Holy Grail set to FLERB.",
"params": [
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "DYNAMIC REVERB",
"page": 23,
"desc": "This reverb, which is modeled on the TC Electronic NOVA REVERB, changes volume according to the dynamics of the input sound.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "SENSE",
"range": "-100 - 100",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "COLOR",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
}
]
},
{
"cat": 2,
"name": "SHIMMER REVERB",
"page": 23,
"desc": "Modeling the Strymon blueSky in Shimmer mode, this effect adds pitch-shifting and delay to reverb.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 100",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
},
{
"k": "LO-DMP",
"range": "0 - 100",
"help": "Adjusts the amount that the low frequencies of the reverb sound are reduced."
},
{
"k": "HI-DMP",
"range": "0 - 100",
"help": "Adjusts the amount that the high frequencies of the reverb sound are reduced."
}
]
},
{
"cat": 2,
"name": "SHIMMER REVERB+",
"page": 23,
"desc": "The pitch of the reverberation sound rises continuously in this magical reverb.",
"params": [
{
"k": "PRE DLY",
"range": "1 - 200",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TAIL",
"range": "OFF, ON",
"help": "When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off."
},
{
"k": "LO-DMP",
"range": "0 - 100",
"help": "Adjusts the amount that the low frequencies of the reverb sound are reduced."
},
{
"k": "HI-DMP",
"range": "0 - 100",
"help": "Adjusts the amount that the high frequencies of the reverb sound are reduced."
}
]
},
{
"cat": 2,
"name": "MANGLED SPACE REVERB",
"page": 24,
"desc": "This reverb has wild echoes like the Eventide Space MangledVerb.",
"params": [
{
"k": "PRE DLY",
"range": "0 - 500",
"help": "Adjusts the delay between input of the original sound and start of the reverb sound."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Sets the duration of the reverberations."
},
{
"k": "SIZE",
"range": "0 - 100",
"help": "Adjusts the size of the reverb space."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "CLIP",
"range": "0 - 100",
"help": "Adjusts the amount of distortion."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "LO",
"range": "-100 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "HI",
"range": "-100 - 100",
"help": "Adjusts volume of high frequencies."
},
{
"k": "VOL",
"range": "0 - 200",
"help": "Adjusts the volume."
}
]
},
{
"cat": 2,
"name": "DUAL REVERB",
"page": 24,
"desc": "This effect can combine two reverbs like the Eventide Space DualVerb.",
"params": [
{
"k": "PRE DLY A",
"range": "0 - 750",
"help": "Sets the pre-delay time of Reverb A."
},
{
"k": "PRE DLY B",
"range": "0 - 750",
"help": "Sets the pre-delay time of Reverb B."
},
{
"k": "A-B MIX",
"range": "A9B0 - A0B9",
"help": "Adjust the mix of the Reverb A and B effect sounds."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "DECAY A",
"range": "0 - 100",
"help": "Sets the reverberation length for Reverb A."
},
{
"k": "DECAY B",
"range": "0 - 100",
"help": "Sets the reverberation length for Reverb B."
},
{
"k": "TONE A",
"range": "-100 - 100",
"help": "Adjusts the tone of Reverb A."
},
{
"k": "TONE B",
"range": "-100 - 100",
"help": "Adjusts the tone of Reverb B."
},
{
"k": "SIZE",
"range": "A1B1 ~ A9B1 ~ A9B9 ~ A1B9 ~ A1B1",
"help": "A1B1 ~ A9B1 ~ Adjusts the size of the reverb."
}
]
},
{
"cat": 3,
"name": "AUTO PAN",
"page": 25,
"desc": "This effect moves the sound image cyclically left and right.",
"params": [
{
"k": "RATE",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "WIDTH",
"range": "L50 - R50",
"help": "Sets the width of the panning."
},
{
"k": "CLIP",
"range": "0 - 10",
"help": "Adjusts the amount of waveform clipping. Higher values emphasize the auto-panning effect more."
},
{
"k": "DEPTH",
"range": "0 - 10",
"help": "Sets the depth of the modulation."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 3,
"name": "LOOP ROLL",
"page": 25,
"desc": "This effect allows you use the footswitch to sample and hold what you play.",
"params": [
{
"k": "TIME",
"range": "10 - 4000",
"help": "Sets the loop time."
},
{
"k": "DUTY",
"range": "25 - 100",
"help": "Sets the time that the sample-and-hold sound is produced."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "ON/OFF",
"range": "LATCH, UNLATCH",
"help": "Sets the foot switch function."
}
]
},
{
"cat": 3,
"name": "BOMBER",
"page": 25,
"desc": "This effect generates explosive sounds.",
"params": [
{
"k": "DECAY",
"range": "1 - 100",
"help": "Adjusts the length of the explosive sound."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "TRGGR",
"range": "INPUT, FOOT SW",
"help": "This sets the trigger for the bomb sound."
}
]
},
{
"cat": 3,
"name": "BIT CRUSHER",
"page": 25,
"desc": "This effect creates a lo-fi sound.",
"params": [
{
"k": "BIT",
"range": "4 - 16",
"help": "Sets bit depth."
},
{
"k": "SAMPLE",
"range": "0 - 50",
"help": "Sets sampling rate."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 3,
"name": "MONO SYNTH",
"page": 25,
"desc": "This effect produces the sound of a monophonic (single-note playing) guitar synthesizer that detects the pitch of the input signal.",
"params": [
{
"k": "WAVE",
"range": "SINE, TRI, SAWUP, SAWDN",
"help": "Sets waveform."
},
{
"k": "SPEED",
"range": "0 - 100",
"help": "Adjusts smoothness of pitch change."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "SYNTH",
"range": "0 - 100",
"help": "Adjusts synthesizer sound level."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjusts level of original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 3,
"name": "Z-ORGAN",
"page": 25,
"desc": "This effect simulates an organ sound.",
"params": [
{
"k": "HPF",
"range": "0 - 10",
"help": "Adjusts high-pass filter cutoff frequency."
},
{
"k": "LPF",
"range": "0 - 10",
"help": "Adjusts low-pass filter cutoff frequency."
},
{
"k": "UPPER",
"range": "0 - 100",
"help": "Adjusts volume of high frequencies."
},
{
"k": "LOWER",
"range": "0 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjusts level of original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 3,
"name": "ROTO CLOSET",
"page": 25,
"desc": "Simulates a rotary speaker.",
"params": [
{
"k": "MODE",
"range": "SLOW, FAST",
"help": "Sets the rotary mode."
},
{
"k": "DRIVE",
"range": "0 - 100",
"help": "Adjusts the amount of amplification from the preamp."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between the horn (high frequencies) and the drum (low frequencies)."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 3,
"name": "LINE SELECTOR",
"page": 26,
"desc": "Sound input into the LineSel effect is sent directly to the jacks when OFF and to the next effect in order when ON. ( See Table 2 )",
"params": [
{
"k": "EFX LVL",
"range": "0 - 150",
"help": "Adjusts level sent to next effect."
},
{
"k": "OUT LVL",
"range": "0 - 150",
"help": "Adjusts level sent directly to the outputs."
}
]
},
{
"cat": 4,
"name": "COMPRESSOR",
"page": 27,
"desc": "This compressor in the style of the MXR Dyna Comp.",
"params": [
{
"k": "SENSE",
"range": "0 - 10",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "ATTCK",
"range": "SLOW, FAST",
"help": "Sets compressor attack speed to Fast or Slow."
},
{
"k": "TONE",
"range": "0 - 10",
"help": "Adjusts the tone."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "RACK COMPRESSOR",
"page": 27,
"desc": "This compressor allows more detailed adjustment than Comp.",
"params": [
{
"k": "THRSH",
"range": "0 - 50",
"help": "Sets the level that activates the compressor."
},
{
"k": "RATIO",
"range": "1 - 10",
"help": "Adjusts the compression ratio."
},
{
"k": "ATTCK",
"range": "1 - 10",
"help": "Sets compressor attack speed."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "GRAY COMPRESSOR",
"page": 27,
"desc": "This models a ROSS Compressor. COMPRESSOR Added parameters allow you to adjust the tone.",
"params": [
{
"k": "SUSTN",
"range": "0 - 100",
"help": "Adjusts the sustain."
},
{
"k": "LO",
"range": "0 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "HI",
"range": "0 - 100",
"help": "Adjusts volume of high frequencies."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "OPTICAL COMPRESSOR",
"page": 27,
"desc": "This is an optical compressor.",
"params": [
{
"k": "DRIVE",
"range": "0 - 10",
"help": "Adjusts the depth of the compression."
},
{
"k": "LO",
"range": "0 - 100",
"help": "Adjusts volume of low frequencies."
},
{
"k": "HI",
"range": "0 - 100",
"help": "Adjusts volume of high frequencies."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "160 COMPRESSOR",
"page": 27,
"desc": "This compressor is in the style of the dbx 160A.",
"params": [
{
"k": "THRSHLD",
"range": "-60 - 0",
"help": "Adjusts the threshold that determines when the effect is activated."
},
{
"k": "RATIO",
"range": "1.0 - 10.0",
"help": "Adjusts the compression ratio."
},
{
"k": "KNEE",
"range": "SOFT, HARD",
"help": "Sets the type of knee."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "DUAL COMPRESSOR",
"page": 27,
"desc": "This is a compressor which allows separate settings for the low frequency and high frequency range.",
"params": [
{
"k": "FREQ",
"range": "300Hz - 1.5kHz",
"help": "Adjusts the crossover point between the high frequency and low frequency range."
},
{
"k": "LOCOMP",
"range": "0 - 50",
"help": "Adjusts the compression depth in the low frequency range."
},
{
"k": "HICOMP",
"range": "0 - 50",
"help": "Adjusts the compression depth in the high frequency range."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "MULTIBAND COMPRESSOR",
"page": 27,
"desc": "This is a simulation of the MultiComp (MODE:MB).",
"params": [
{
"k": "COMP",
"range": "0 - 100",
"help": "Adjusts the depth of the compression."
},
{
"k": "LOTHR",
"range": "0 - 100",
"help": "Adjusts the threshold that triggers the low-frequency effect."
},
{
"k": "HITHR",
"range": "0 - 100",
"help": "Adjusts the threshold that triggers the high-frequency effect."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "LIMITER",
"page": 27,
"desc": "This is a limiter that suppresses signal peaks above a certain reference level.",
"params": [
{
"k": "THRSH",
"range": "0 - 50",
"help": "Adjusts the effect sensitivity."
},
{
"k": "RATIO",
"range": "1 - 10",
"help": "Adjusts the compression ratio."
},
{
"k": "REL",
"range": "1 - 10",
"help": "This is a limiter that suppresses signal peaks above a certain reference level."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "ORANGE LIMITER",
"page": 28,
"desc": "This models an ORANGE SQUEEZER.",
"params": [
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "ZOOM NOISE REDUCTION",
"page": 28,
"desc": "ZOOM's unique noise reduction cuts noise during pauses in playing without affecting the tone.",
"params": [
{
"k": "DETCT",
"range": "GTRIN, EFXIN",
"help": "Sets control signal detection level."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of noise reduction."
},
{
"k": "THRSH",
"range": "0 - 100",
"help": "Adjusts the effect sensitivity."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Adjust the envelope release."
}
]
},
{
"cat": 4,
"name": "NOISE GATE",
"page": 28,
"desc": "This is a noise gate that cuts the sound during playing pauses.",
"params": [
{
"k": "DETCT",
"range": "GTRIN, EFXIN",
"help": "Sets control signal detection level."
},
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of noise reduction."
},
{
"k": "THRSH",
"range": "0 - 100",
"help": "Adjusts the effect sensitivity."
},
{
"k": "DECAY",
"range": "0 - 100",
"help": "Adjust the envelope release."
}
]
},
{
"cat": 4,
"name": "DIRTY GATE",
"page": 28,
"desc": "This vintage style gate features a characteristic way of closing.",
"params": [
{
"k": "THRSH",
"range": "1 - 25",
"help": "Adjusts the effect sensitivity."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 4,
"name": "SLOW ATTACK",
"page": 28,
"desc": "This effect slows the attack of each note, resulting in a violin-like performance.",
"params": [
{
"k": "TIME",
"range": "1 - 50",
"help": "Adjusts the attack time."
},
{
"k": "CURVE",
"range": "0 - 10",
"help": "Set the curve of volume change during attack."
},
{
"k": "TONE",
"range": "0 - 100",
"help": "Adjusts the tone."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "AUTO WAH",
"page": 29,
"desc": "This effect varies wah in accordance with picking intensity.",
"params": [
{
"k": "MODE",
"range": "DOWN, UP",
"help": "Sets direction of movement of the filter."
},
{
"k": "SENSE",
"range": "1 - 10",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "RESONANCE FILTER",
"page": 29,
"desc": "This effect varies the resonance filter frequency according to picking intensity.",
"params": [
{
"k": "MODE",
"range": "DOWN, UP",
"help": "Sets direction of movement of the filter."
},
{
"k": "SENSE",
"range": "1 - 10",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "AUTO FILTER",
"page": 29,
"desc": "This is a resonance filter with a sharp envelope.",
"params": [
{
"k": "MODE",
"range": "UP, DOWN",
"help": "Sets direction of movement of the filter."
},
{
"k": "SENSE",
"range": "1 - 10",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "PEAK",
"range": "0 - 10",
"help": "Adjusts the Q value of the filter."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjusts the volume of the unaffected sound."
}
]
},
{
"cat": 5,
"name": "Z TRON FILTER",
"page": 29,
"desc": "This is like a Q-Tron Envelope Filter in LP mode.",
"params": [
{
"k": "SENSE",
"range": "-10 - 10",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjusts the volume of the unaffected sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "LOW PASS FILTER",
"page": 29,
"desc": "This effect varies the low pass filter frequency according to picking intensity.",
"params": [
{
"k": "FREQ",
"range": "0 - 100",
"help": "Sets minimum frequency of low pass filter."
},
{
"k": "SENSE",
"range": "FST100 - SLW100",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "RESO",
"range": "2P-10 - 4P-10",
"help": "Sets effect resonance."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
}
]
},
{
"cat": 5,
"name": "BASS AUTO WAH",
"page": 29,
"desc": "You can adjust the mix of this bass guitar auto-wah with the original signal.",
"params": [
{
"k": "SENSE",
"range": "-10 - 10",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
},
{
"k": "DRY",
"range": "0 - 100",
"help": "Adjusts the volume of the unaffected sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "CRY FILTER",
"page": 29,
"desc": "This effect varies the sound like a talking modulator.",
"params": [
{
"k": "RANGE",
"range": "1 - 10",
"help": "Adjusts the frequency range processed by the effect."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
},
{
"k": "SENSE",
"range": "-10 - 10",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
}
]
},
{
"cat": 5,
"name": "BASS CRY FILTER",
"page": 29,
"desc": "This talking modulator is suitable for the bass frequency range.",
"params": [
{
"k": "RANGE",
"range": "1 - 10",
"help": "Adjusts the frequency range processed by the effect."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
},
{
"k": "SENSE",
"range": "-10 - 10",
"help": "Adjusts the sensitivity of the effect."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
}
]
},
{
"cat": 5,
"name": "LFO FILTER",
"page": 30,
"desc": "This filter effect changes tone characteristics cyclically.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
},
{
"k": "WAVE",
"range": "SINE, TRI, SAWUP, SAWDOWN",
"help": "Sets the modulation waveform."
}
]
},
{
"cat": 5,
"name": "SEQUENCE FILTER",
"page": 30,
"desc": "The sequence filter has the flavor of a Z.Vex Seek-Wah.",
"params": [
{
"k": "STEP",
"range": "2 - 8",
"help": "Adjusts number of sequence steps."
},
{
"k": "PTTRN",
"range": "1 - 8",
"help": "Sets effect pattern."
},
{
"k": "SPEED",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
}
]
},
{
"cat": 5,
"name": "RANDOM FILTER",
"page": 30,
"desc": "This filter effect changes character randomly.",
"params": [
{
"k": "TYPE",
"range": "HPF, BPF, LPF",
"help": "Sets filter type."
},
{
"k": "SPEED",
"range": "1 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "BAL",
"range": "0 - 100",
"help": "Adjusts the balance between original and effect sounds."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "STEP FILTER",
"page": 30,
"desc": "This special effect gives the sound a stepped quality.",
"params": [
{
"k": "DEPTH",
"range": "0 - 100",
"help": "Sets the depth of the modulation."
},
{
"k": "RATE",
"range": "0 - 50",
"help": "Sets the speed of the modulation."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Sets effect resonance."
},
{
"k": "SHAPE",
"range": "0 - 10",
"help": "Adjusts the effect envelope."
}
]
},
{
"cat": 5,
"name": "COMB FILTER",
"page": 30,
"desc": "This effect uses the comb filter that results from fixing the modulation of the flanger like an equalizer.",
"params": [
{
"k": "FREQ",
"range": "1 - 50",
"help": "This sets the emphasized frequency."
},
{
"k": "RESO",
"range": "-10 - 10",
"help": "Adjusts the intensity of the resonance sound of the effect."
},
{
"k": "HI-DMP",
"range": "0 - 10",
"help": "Adjusts the treble attenuation of the effect sound."
},
{
"k": "MIX",
"range": "0 - 100",
"help": "Adjusts the amount of effected sound that is mixed with the original sound."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "SLOW FILTER",
"page": 30,
"desc": "The filter frequency of this effect changes, triggered by picking.",
"params": [
{
"k": "TIME",
"range": "1 - 50",
"help": "Sets the time taken to change the sound."
},
{
"k": "CURVE",
"range": "0 - 10",
"help": "Adjusts the curve of the sound change."
},
{
"k": "RESO",
"range": "0 - 10",
"help": "Adjusts the intensity of the modulation."
},
{
"k": "TYPE",
"range": "2POLE, 4POLE",
"help": "Adjusts amount of filter applied."
},
{
"k": "MODE",
"range": "UP, DOWN",
"help": "Sets direction of movement of the filter."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "GUITAR GRAPHIC EQ",
"page": 30,
"desc": "This mono graphic equalizer has 6 bands that suit guitar frequencies.",
"params": [
{
"k": "160HZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (160 Hz) frequency band."
},
{
"k": "400HZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (400 Hz) frequency band."
},
{
"k": "800HZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (800 Hz) frequency band."
},
{
"k": "3.2KHZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (3.2 kHz) frequency band."
},
{
"k": "6.4KHZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (6.4 kHz) frequency band."
},
{
"k": "12KHZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (12 kHz) frequency band."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "STEREO GUITAR GRAPHIC EQ",
"page": 31,
"desc": "This stereo graphic equalizer has 6 bands that suit guitar frequencies.",
"params": [
{
"k": "160HZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (160 Hz) frequency band."
},
{
"k": "400HZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (400 Hz) frequency band."
},
{
"k": "800HZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (800 Hz) frequency band."
},
{
"k": "3.2KHZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (3.2 kHz) frequency band."
},
{
"k": "6.4KHZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (6.4 kHz) frequency band."
},
{
"k": "12KHZ",
"range": "-12.0 - 12.0",
"help": "Boosts or cuts the low (12 kHz) frequency band."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "PARAMETRIC EQ",
"page": 31,
"desc": "This is a 1-band parametric equalizer.",
"params": [
{
"k": "FREQ",
"range": "20Hz - 20kHz",
"help": "Sets the frequency of the equalizer."
},
{
"k": "Q",
"range": "0.5 - 16.0",
"help": "Adjusts equalizer Q."
},
{
"k": "GAIN",
"range": "-12.0 - 12.0",
"help": "Adjusts the gain."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "BASS GRAPHIC EQ",
"page": 31,
"desc": "This 7-band graphic equalizer is suitable for the bass frequency range.",
"params": [
{
"k": "50HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 50Hz."
},
{
"k": "120HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 120Hz."
},
{
"k": "400HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 400Hz."
},
{
"k": "500HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 500Hz."
},
{
"k": "800HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 800Hz."
},
{
"k": "4.5KHZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 4.5kHz."
},
{
"k": "10KHZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 10kHz."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "STEREO BASS GRAPHIC EQ",
"page": 31,
"desc": "This stereo graphic equalizer has 7 bands that suit bass guitar frequencies.",
"params": [
{
"k": "50HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 50Hz."
},
{
"k": "120HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 120Hz."
},
{
"k": "400HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 400Hz."
},
{
"k": "500HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 500Hz."
},
{
"k": "800HZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 800Hz."
},
{
"k": "4.5KHZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 4.5kHz."
},
{
"k": "10KHZ",
"range": "-12.0 - 12.0",
"help": "Adjust to boost or cut 10kHz."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "BASS PARAMETRIC EQ",
"page": 31,
"desc": "This 1-band parametric equalizer is suitable for the bass frequency range.",
"params": [
{
"k": "FREQ",
"range": "20Hz - 20kHz",
"help": "Sets the frequency of the equalizer."
},
{
"k": "Q",
"range": "0.5 - 16.0",
"help": "Adjusts equalizer Q."
},
{
"k": "GAIN",
"range": "-20.0 - 20.0",
"help": "Adjusts the gain."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "EXCITER",
"page": 32,
"desc": "This exciter enables flexible control.",
"params": [
{
"k": "BASS",
"range": "0 - 100",
"help": "Adjusts the amount of low-frequency phase correction."
},
{
"k": "TREBLE",
"range": "0 - 100",
"help": "Adjusts the amount of high-frequency phase correction."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
},
{
"k": "ON/OFF",
"range": "LATCH, UNLATCH",
"help": "Sets the foot switch function."
}
]
},
{
"cat": 5,
"name": "BOTTOM UP",
"page": 32,
"desc": "This brings out low and high sounds.",
"params": [
{
"k": "BASS",
"range": "0 - 10",
"help": "Adjusts the amount of low-frequency boost."
},
{
"k": "TREBLE",
"range": "0 - 10",
"help": "Adjusts the amount of high-frequency boost."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "SPLITTER",
"page": 32,
"desc": "This effect divides the signal into two bands (high/low) and lets you freely adjust the mix ratio of the two bands.",
"params": [
{
"k": "FREQ",
"range": "80Hz - 2.5kHz",
"help": "Adjusts the crossover point between the high frequency and low frequency band."
},
{
"k": "LO",
"range": "0 - 100",
"help": "Adjusts the mix ratio of the low frequency band."
},
{
"k": "HI",
"range": "0 - 100",
"help": "Adjusts the mix ratio of the high frequency band."
},
{
"k": "VOL",
"range": "0 - 100",
"help": "Adjusts the volume."
}
]
},
{
"cat": 5,
"name": "STEREO GUITAR GRAPHIC EQ7",
"page": 0,
"desc": "",
"params": [
{
"k": "100HZ",
"range": "Saisie libre",
"help": ""
},
{
"k": "200HZ",
"range": "Saisie libre",
"help": ""
},
{
"k": "400HZ",
"range": "Saisie libre",
"help": ""
},
{
"k": "800HZ",
"range": "Saisie libre",
"help": ""
},
{
"k": "1.6KHZ",
"range": "Saisie libre",
"help": ""
},
{
"k": "3.2KHZ",
"range": "Saisie libre",
"help": ""
},
{
"k": "6.4KHZ",
"range": "Saisie libre",
"help": ""
}
],
"source": "Zoom Classics / Handy Guitar Lab"
}
];
