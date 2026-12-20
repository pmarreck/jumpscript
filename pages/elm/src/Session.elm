module Session exposing (Build(..), input, reply, start)

import Json.Decode as D


type Build
    = FirstBuild String
    | Cached
    | Rebuild String


start : String -> Maybe String -> Build
start source cache =
    case cache of
        Nothing ->
            FirstBuild source

        Just previous ->
            if previous == source then
                Cached

            else
                Rebuild source


input : Build -> Maybe String
input build =
    case build of
        FirstBuild source ->
            Just source

        Rebuild source ->
            Just source

        Cached ->
            Nothing


reply : Int -> D.Value -> Maybe (Result String String)
reply expected raw =
    case D.decodeValue (D.field "id" D.int) raw of
        Ok serial ->
            if expected /= serial then
                Nothing

            else
                case D.decodeValue (D.oneOf [ D.field "error" (D.map Err D.string), D.field "output" (D.map Ok D.string) ]) raw of
                    Ok result ->
                        Just result

                    Err problem ->
                        Just (Err (D.errorToString problem))

        Err problem ->
            Just (Err (D.errorToString problem))
