module SessionTest exposing (suite)

import Expect
import Json.Decode as D
import Json.Encode as E
import LineEditor
import Session
import Test exposing (Test, describe, test)


suite : Test
suite =
    describe "run session"
        [ test "Enter submits the whole command after a split Left key and insertion" <|
            \_ ->
                LineEditor.init { limit = 64, historyLimit = 10 }
                    |> LineEditor.feed "rn\u{001B}"
                    |> Tuple.first
                    |> LineEditor.feed "[Du\u{000D}"
                    |> Tuple.second
                    |> Expect.equal [ "run" ]
        , test "the narrow terminal wraps the insertion point after 26 cells" <|
            \_ ->
                LineEditor.init { limit = 64, historyLimit = 10 }
                    |> LineEditor.feed "abcdefghijklmnopqrstuvwxyz!\u{001B}[D"
                    |> Tuple.first
                    |> LineEditor.position { columns = 26, prefix = 2 }
                    |> Expect.equal { row = 1, column = 2 }
        , test "the first run compiles the edited source" <|
            \_ ->
                Session.start "edited" Nothing
                    |> Expect.equal (Session.FirstBuild "edited")
        , test "identical source reuses the last artifact" <|
            \_ ->
                Session.start "same" (Just "same")
                    |> Expect.equal Session.Cached
        , test "changing cached source recompiles the edit" <|
            \_ ->
                Session.start "changed" (Just "old")
                    |> Expect.equal (Session.Rebuild "changed")
        , test "late failures cannot replace the current result" <|
            \_ ->
                Session.reply 2 (D.decodeString D.value "{\"id\":1,\"error\":\"old\"}" |> Result.withDefault E.null)
                    |> Expect.equal Nothing
        , test "cache hits send no source to the compiler" <|
            \_ -> Session.input Session.Cached |> Expect.equal Nothing
        , test "the worker's output arrives unchanged" <|
            \_ -> Session.reply 4 (E.object [ ( "id", E.int 4 ), ( "output", E.string "ok" ) ]) |> Expect.equal (Just (Ok "ok"))
        , test "a compiler diagnostic is preserved" <|
            \_ -> Session.reply 5 (E.object [ ( "id", E.int 5 ), ( "error", E.string "main.zig" ) ]) |> Expect.equal (Just (Err "main.zig"))
        , test "a malformed output becomes a reported failure" <|
            \_ ->
                case Session.reply 3 (E.object [ ( "id", E.int 3 ), ( "output", E.int 8 ) ]) of
                    Just (Err _) ->
                        Expect.pass

                    _ ->
                        Expect.fail "Expected a protocol error"
        ]
