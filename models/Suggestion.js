const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const SuggestionSchema = new Schema({

    suggestionFrom:{
        type: Schema.Types.ObjectId,
        ref: 'User'
    },

    
})