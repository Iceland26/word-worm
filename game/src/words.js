// Word Worm — the word list. Common, friendly English words a player is happy to spell,
// grouped by length so the ramp can ask for longer words as a run goes on. Every word is
// plain A–Z and exactly as long as its group says.

export const WORDS_BY_LENGTH = {
  4: [
    'FROG', 'CAKE', 'LION', 'BEAR', 'WOLF', 'FISH', 'BIRD', 'STAR', 'MOON', 'RAIN',
    'SNOW', 'LEAF', 'TREE', 'ROSE', 'GOLD', 'BOAT', 'SHIP', 'KITE', 'BALL', 'BOOK',
    'BELL', 'CORN', 'PLUM', 'PEAR', 'LAMB', 'DUCK', 'GOAT', 'PONY', 'FIRE', 'WAVE',
    'WIND', 'ROCK', 'SAND', 'LAKE', 'POND', 'CAVE', 'NEST', 'EGGS', 'MILK', 'RICE',
    'SOUP', 'JAMS', 'PLAY', 'JUMP', 'SWIM', 'SING', 'READ', 'KING', 'FERN', 'MINT',
  ],
  5: [
    'APPLE', 'HOUSE', 'MOUSE', 'HORSE', 'TIGER', 'ZEBRA', 'PANDA', 'KOALA', 'WHALE', 'SHARK',
    'SNAKE', 'EAGLE', 'PIANO', 'LEMON', 'MANGO', 'PEACH', 'GRAPE', 'MELON', 'BREAD', 'HONEY',
    'SUGAR', 'SPICE', 'RIVER', 'OCEAN', 'BEACH', 'CLOUD', 'STORM', 'SUNNY', 'HAPPY', 'SMILE',
    'DANCE', 'MUSIC', 'STORY', 'DREAM', 'MAGIC', 'FAIRY', 'GIANT', 'ROBOT', 'TRAIN', 'PLANE',
    'TRUCK', 'WHEEL', 'CHAIR', 'TABLE', 'CLOCK', 'WATCH', 'LILAC', 'TULIP', 'DAISY', 'PETAL',
  ],
  6: [
    'PLANET', 'GARDEN', 'BANANA', 'ORANGE', 'TURTLE', 'RABBIT', 'MONKEY', 'DONKEY', 'COFFEE', 'COOKIE',
    'CASTLE', 'BRIDGE', 'WINTER', 'SUMMER', 'SPRING', 'AUTUMN', 'FOREST', 'ISLAND', 'DESERT', 'JUNGLE',
    'STREAM', 'MEADOW', 'FLOWER', 'CANDLE', 'BUTTON', 'POCKET', 'ROCKET', 'PIRATE', 'WIZARD', 'DRAGON',
    'KNIGHT', 'SCHOOL', 'FRIEND', 'FAMILY', 'MOTHER', 'FATHER', 'SISTER', 'DINNER', 'PICNIC', 'CAMERA',
    'GUITAR', 'VIOLIN', 'PUZZLE', 'MARBLE', 'BUBBLE', 'CRAYON', 'WALNUT', 'PARROT', 'CANARY', 'PEPPER',
  ],
  7: [
    'RAINBOW', 'DOLPHIN', 'PENGUIN', 'GIRAFFE', 'OCTOPUS', 'HAMSTER', 'CHICKEN', 'POPCORN', 'PANCAKE', 'CUPCAKE',
    'MUFFINS', 'BICYCLE', 'TRACTOR', 'BALLOON', 'KITCHEN', 'BEDROOM', 'CAPTAIN', 'COMPASS', 'LANTERN', 'BLANKET',
    'JOURNEY', 'MYSTERY', 'DIAMOND', 'CRYSTAL', 'THUNDER', 'WEATHER', 'HARVEST', 'MORNING', 'EVENING', 'HOLIDAY',
    'LIBRARY', 'PICTURE', 'STICKER', 'POPULAR', 'WINDOWS', 'CRAYONS', 'PILLOWS', 'SUNSETS', 'POPPIES', 'PANTHER',
  ],
  8: [
    'ELEPHANT', 'KANGAROO', 'LADYBIRD', 'SANDWICH', 'BROCCOLI', 'CUCUMBER', 'TOMATOES', 'POTATOES', 'MOUNTAIN', 'FIREWORK',
    'CAMPFIRE', 'HOMEWORK', 'NOTEBOOK', 'BACKPACK', 'UMBRELLA', 'RAINCOAT', 'SNEAKERS', 'BASEBALL', 'FOOTBALL', 'SWIMMING',
    'PAINTING', 'AVOCADOS', 'SEASHORE', 'STARFISH', 'SEAHORSE', 'LUNCHBOX', 'SUITCASE', 'POSTCARD', 'SNOWBALL', 'FOOTSTEP',
    'DOORBELL', 'BIRTHDAY', 'TREASURE', 'SQUIRREL', 'CHIPMUNK', 'HEDGEHOG', 'ANTEATER', 'PLATYPUS', 'CINNAMON', 'CUPBOARD',
  ],
  9: [
    'ALLIGATOR', 'CROCODILE', 'BUTTERFLY', 'DRAGONFLY', 'PORCUPINE', 'CHAMELEON', 'PINEAPPLE', 'TANGERINE', 'CHOCOLATE', 'BLUEBERRY',
    'RASPBERRY', 'ADVENTURE', 'BREAKFAST', 'SPAGHETTI', 'CROISSANT', 'HAPPINESS', 'SUNFLOWER', 'SNOWFLAKE', 'MOONLIGHT', 'STARLIGHT',
    'FIREFLIES', 'JELLYFISH', 'ARMADILLO', 'FLAMINGOS', 'TREEHOUSE', 'HAIRBRUSH', 'NIGHTMARE', 'SOMETHING', 'VEGETABLE', 'DANDELION',
    'CROSSWORD', 'SUBMARINE', 'TELESCOPE', 'HEDGEHOGS', 'SQUIRRELS', 'CHIPMUNKS', 'WOODCHUCK', 'KANGAROOS', 'BAGUETTES', 'OMELETTES',
  ],
};

// Scrabble letter values; state.js multiplies them by LETTER_POINT_SCALE for the score.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

// Letters a decoy tile can show. Weighted toward common letters so decoys look plausible
// next to the word's own letters instead of standing out as obvious fakes.
export const DECOY_LETTERS = 'ETAOINSHRDLUCMFWYPBGVKJXQZ';
