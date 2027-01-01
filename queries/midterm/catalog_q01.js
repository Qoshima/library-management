// Operation 1: Search books by title.
// Which books contain the phrase "The Last Wish"?

db = db.getSiblingDB("library_management");

printjson(
    db.books.find(
        {
            $text: {
                $search: "\"The Last Wish\""
            }
        },
        {
            _id: 0,
            title: 1,
            authors: 1,
            genres: 1,
            publication: 1
        }
    ).toArray()
);